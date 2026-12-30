// Hardware-aware model recommender. Pure function, runs entirely in browser.

import { catalog, type CatalogModel, type CatalogQuant } from "./model-registry";

export type Platform =
  | "apple-silicon"
  | "nvidia-gpu"
  | "amd-gpu"
  | "intel-gpu"
  | "cpu-only";

export type UseCase = "general" | "code" | "longContext" | "math";
export type LicenseFilter = "any" | "permissive-only";

export type HardwareSpec = {
  platform: Platform;
  gpuVramGb?: number;
  systemRamGb: number;
  unifiedMemoryGb?: number;
  useCase: UseCase;
  licenseFilter: LicenseFilter;
};

export type Recommendation = {
  model: CatalogModel;
  quant: CatalogQuant;
  fitMemoryGb: number;
  availableMemoryGb: number;
  /** Experts live in system RAM; fit and available memory then refer to RAM. */
  offload: boolean;
  headroomGb: number;
  speedBucket: "fast" | "moderate" | "slow";
  score: number;
  ollamaCommand: string;
  llamaCppCommand: string;
};

const SAFETY_MARGIN = 1.15;

export function computeAvailableMemory(spec: HardwareSpec): number {
  switch (spec.platform) {
    case "apple-silicon":
      return Math.max(0, (spec.unifiedMemoryGb ?? 0) - 6);
    case "nvidia-gpu":
    case "amd-gpu":
    case "intel-gpu":
      return Math.max(0, (spec.gpuVramGb ?? 0) - 2);
    case "cpu-only":
      return Math.max(0, spec.systemRamGb - 4);
  }
}

function isDiscreteGpu(platform: Platform): boolean {
  return platform === "nvidia-gpu" || platform === "amd-gpu" || platform === "intel-gpu";
}

// System RAM left for the experts of a MoE model, after the OS takes its share.
const RAM_OVERHEAD_GB = 4;

// Context and compute buffers that stay on the GPU even when experts do not.
const OFFLOAD_VRAM_BUFFER_GB = 3;

function activeParams(model: CatalogModel): number {
  if (!model.isMoE) return model.paramBillions;
  return model.activeParamBillions ?? model.paramBillions * 0.2;
}

function predictSpeed(
  model: CatalogModel,
  spec: HardwareSpec,
  offload: boolean
): Recommendation["speedBucket"] {
  // Experts in system RAM cost about one step: Mistral 5 Nano, "fast" when
  // fully on an NVIDIA card, is reported at ~39 tok/s on an RTX 3090 this way.
  if (offload) {
    return predictSpeed(model, spec, false) === "fast" ? "moderate" : "slow";
  }

  const active = activeParams(model);

  switch (spec.platform) {
    case "nvidia-gpu":
      if (active <= 9) return "fast";
      if (active <= 16) return "moderate";
      return "slow";
    case "apple-silicon":
      if (active <= 9) return "fast";
      if (active <= 32) return "moderate";
      return "slow";
    case "amd-gpu":
    case "intel-gpu":
      if (active <= 7) return "fast";
      if (active <= 14) return "moderate";
      return "slow";
    case "cpu-only":
      if (active <= 4) return "moderate";
      return "slow";
  }
}

function pickQuant(model: CatalogModel, availableGb: number): CatalogQuant | null {
  const sorted = [...model.quants].sort((a, b) => b.memoryGb - a.memoryGb);
  for (const q of sorted) {
    if (q.memoryGb * SAFETY_MARGIN <= availableGb) return q;
  }
  return null;
}

const QUALITY_ORDER: CatalogQuant["qualityBucket"][] = ["low", "medium", "high", "near-fp16"];

// A MoE model only reads a few experts per token, so on a discrete GPU the
// experts can wait in system RAM while everything else stays in VRAM. The
// whole file has to fit in RAM; the active parameters bound from above what
// must stay on the GPU. Builds that need a fork are left out, since the fork
// may not have llama.cpp's automatic placement.
function pickOffloadQuant(model: CatalogModel, spec: HardwareSpec, vramGb: number): CatalogQuant | null {
  if (!model.isMoE || !isDiscreteGpu(spec.platform)) return null;
  const ramGb = spec.systemRamGb - RAM_OVERHEAD_GB;
  const activeShare = activeParams(model) / model.paramBillions;
  const sorted = [...model.quants].sort((a, b) => b.memoryGb - a.memoryGb);
  return (
    sorted.find(
      (q) =>
        !q.forkRepo &&
        q.memoryGb <= ramGb &&
        q.memoryGb * activeShare + OFFLOAD_VRAM_BUFFER_GB <= vramGb
    ) ?? null
  );
}

function scoreRecommendation(
  model: CatalogModel,
  quant: CatalogQuant,
  headroomGb: number,
  useCase: UseCase
): number {
  const useCaseComponent = (model.useCase[useCase] / 10) * 50;
  const qualityMap: Record<CatalogQuant["qualityBucket"], number> = {
    low: 0.6,
    medium: 0.75,
    high: 0.9,
    "near-fp16": 1.0
  };
  const qualityComponent = qualityMap[quant.qualityBucket] * 20;
  const recencyComponent = Math.max(0, model.releaseYear - 2023) * 5;
  const headroomComponent = Math.min(1, headroomGb / 8) * 15;
  return useCaseComponent + qualityComponent + recencyComponent + headroomComponent;
}

function passesLicenseFilter(model: CatalogModel, filter: LicenseFilter): boolean {
  return filter !== "permissive-only" || model.license.tier === "permissive";
}

function buildOllamaCommand(model: CatalogModel, offload: boolean): string {
  if (!model.ollamaTag) {
    return "# No verified Ollama tag in the RunLocal catalog yet; check ollama.com/library or the model card.";
  }
  // Only the tag CI has resolved is printed. This used to append the quant
  // name to the base tag, which produced tags nobody had checked — and in
  // some cases could not exist, like glm-4.7-flash:latest-q8_0. Ollama's own
  // default for a tag is usually a 4-bit build; when you want a specific
  // quantization, the llama.cpp command below names the exact file.
  const run = `ollama run ${model.ollamaTag}`;
  return offload
    ? `# Too big for the GPU alone: Ollama will spill into system RAM.\n# llama.cpp gives you more control over what stays on the card.\n${run}`
    : run;
}

function buildLlamaCppCommand(model: CatalogModel, quant: CatalogQuant, offload: boolean): string {
  if (!model.hfPath) {
    return "# No verified GGUF source in the RunLocal catalog yet; open the official model card and choose a current GGUF quantization.";
  }

  if (!/gguf/i.test(model.hfPath)) {
    return `# Official model: https://huggingface.co/${model.hfPath}\n# Choose a trusted GGUF conversion for ${quant.name}; RunLocal will not guess a download filename.`;
  }

  // The filename is never inferred from the repo name. Repositories vary too
  // much for that: some prefix the quant (Qwen3.8-27B-UD-Q4_K_M), some use a
  // dot (Phi-4-mini-instruct.Q8_0), some split a build across a subdirectory
  // of shards. A guess that looks right and 404s is worse than no command.
  if (!quant.path) {
    return [
      `# ${model.hfPath} publishes GGUF builds, but RunLocal has not verified a`,
      `# filename for ${quant.name}. Open the repository and pick the file yourself.`
    ].join("\n");
  }

  // A path with a directory component is a sharded build: fetch the whole
  // directory and point llama.cpp at the first shard, which loads the rest.
  // Some repos keep shards at the root instead (ggml-org does), so a
  // "-00001-of-N" name fetches its siblings by prefix; otherwise the command
  // would download a few-megabyte header shard and nothing else.
  const shardDir = quant.path.includes("/") ? quant.path.split("/")[0] : null;
  const rootShard = !shardDir ? quant.path.match(/^(.*)-00001-of-\d+\.gguf$/) : null;
  const download = shardDir
    ? `huggingface-cli download ${model.hfPath} --include "${shardDir}/*" \\`
    : rootShard
      ? `huggingface-cli download ${model.hfPath} --include "${rootShard[1]}-*.gguf" \\`
      : `huggingface-cli download ${model.hfPath} ${quant.path} \\`;

  // Files that only a fork can load get the fork's build steps in front, so
  // the ./build/bin path below points at a binary that understands them.
  const forkBuild = quant.forkRepo
    ? [
        `# Stock llama.cpp cannot run ${quant.name}. Build the fork this file needs:`,
        `git clone ${quant.forkRepo} && cd llama.cpp`,
        `cmake -B build -DGGML_CUDA=ON && cmake --build build -j   # drop -DGGML_CUDA=ON on a Mac`,
        ``
      ]
    : [];

  // With --n-gpu-layers left out, llama.cpp's --fit (on by default) fills the
  // GPU and keeps the experts that do not fit in system RAM. Forcing 999 here
  // would switch that off and run out of VRAM.
  const placement = offload ? [] : [`  --n-gpu-layers 999 \\`];
  const offloadNote = offload
    ? [
        `# No --n-gpu-layers here: llama.cpp keeps the experts that do not fit in system RAM.`,
        `# On a recent build, add --moe-cache-fit to cache the busiest experts on the GPU.`
      ]
    : [];

  return [
    ...forkBuild,
    download,
    `  --local-dir ./models`,
    ``,
    ...offloadNote,
    `./build/bin/llama-server \\`,
    `  --model ./models/${quant.path} \\`,
    `  --ctx-size 8192 \\`,
    ...placement,
    `  --port 8080`
  ].join("\n");
}

export function recommend(spec: HardwareSpec, limit = 6, offloadLimit = 5): {
  available: number;
  recommendations: Recommendation[];
  /** MoE models that need system RAM for their experts, ranked separately. */
  offloaded: Recommendation[];
  excluded: { model: CatalogModel; reason: string }[];
} {
  const available = computeAvailableMemory(spec);
  const recommendations: Recommendation[] = [];
  const excluded: { model: CatalogModel; reason: string }[] = [];

  for (const model of catalog) {
    if (!passesLicenseFilter(model, spec.licenseFilter)) {
      excluded.push({ model, reason: "Excluded by license filter." });
      continue;
    }

    // Offloading only steps in when the model does not fit on the GPU, or
    // when all that fits is a low-quality build and RAM allows a better one.
    const gpuQuant = pickQuant(model, available);
    const offloadQuant =
      !gpuQuant || gpuQuant.qualityBucket === "low"
        ? pickOffloadQuant(model, spec, available)
        : null;
    const offload =
      offloadQuant !== null &&
      (!gpuQuant ||
        QUALITY_ORDER.indexOf(offloadQuant.qualityBucket) >
          QUALITY_ORDER.indexOf(gpuQuant.qualityBucket));
    const quant = offload ? offloadQuant : gpuQuant;
    if (!quant) {
      const smallest = Math.min(...model.quants.map((q) => q.memoryGb));
      const ramHint =
        model.isMoE && isDiscreteGpu(spec.platform)
          ? ` Keeping its experts in system RAM would take about ${Math.ceil(smallest + RAM_OVERHEAD_GB)} GB of RAM, plus enough VRAM for the rest.`
          : "";
      excluded.push({
        model,
        reason: `Smallest listed quant (~${smallest} GB before safety margin) exceeds available inference memory (${available.toFixed(1)} GB).${ramHint}`
      });
      continue;
    }

    const fit = quant.memoryGb;
    const budget = offload ? spec.systemRamGb - RAM_OVERHEAD_GB : available;
    // Spare RAM does not make an offloaded model run better, so it earns no
    // headroom bonus.
    const headroom = offload ? 0 : available - fit;
    recommendations.push({
      model,
      quant,
      fitMemoryGb: fit,
      availableMemoryGb: budget,
      offload,
      headroomGb: headroom,
      speedBucket: predictSpeed(model, spec, offload),
      score: scoreRecommendation(model, quant, headroom, spec.useCase),
      ollamaCommand: buildOllamaCommand(model, offload),
      llamaCppCommand: buildLlamaCppCommand(model, quant, offload)
    });
  }

  recommendations.sort((a, b) => b.score - a.score);
  return {
    available,
    recommendations: recommendations.filter((r) => !r.offload).slice(0, limit),
    offloaded: recommendations.filter((r) => r.offload).slice(0, offloadLimit),
    excluded
  };
}
