// Canonical RunLocal model registry.
//
// Editorial directory, hardware picker and Frontier are all derived from this
// file. Family metadata lives here once; hardware profiles only add
// quantization/runtime-specific information.

export type LicenseTier = "permissive" | "open-weight" | "non-commercial";

export type DirectoryModel = {
  slug: string;
  name: string;
  author: string;
  origin: string;
  license: string;
  paramSizes: string[];
  contextWindow: string;
  bestFor: string[];
  notes: string;
  url: string;
  releaseYear: number;
};

export type CatalogQuant = {
  name: string;
  qualityBucket: "low" | "medium" | "high" | "near-fp16";
  memoryGb: number;
  // Repo-relative path of the GGUF to load, verified against the Hub. The
  // first shard when a build is split; llama.cpp finds the rest. Omit only
  // when no filename has been checked: the command generator then refuses to
  // print a download line rather than guessing one that 404s.
  path?: string;
  // Set when stock llama.cpp cannot run this file and a fork is required, as
  // with Prism ML's ternary packs. The command generator then prints the fork
  // build instead of assuming an upstream binary, which would either reject
  // the file or load it and produce garbage.
  forkRepo?: string;
};

export type HardwareProfile = {
  id: string;
  familyId: string;
  variant: string;
  paramBillions: number;
  activeParamBillions?: number;
  isMoE: boolean;
  contextWindow?: number;
  useCase: { general: number; code: number; longContext: number; math: number };
  ollamaTag?: string;
  hfPath?: string;
  quants: CatalogQuant[];
  notes?: string;
};

export type CatalogModel = HardwareProfile & {
  family: string;
  origin: string;
  license: { tier: LicenseTier; label: string };
  contextWindow: number;
  releaseYear: number;
};

export type FrontierModel = {
  slug: string;
  name: string;
  author: string;
  origin: string;
  license: string;
  licenseTier: "permissive" | "open-weight";
  totalParams: string;
  contextWindow: string;
  released: string;
  headline: string;
  hardwareReality: string;
  accessInstead: string;
  littleSibling?: string;
  url: string;
};

type Family = {
  id: string;
  directory: DirectoryModel;
  pickerMeta: {
    family: string;
    origin: string;
    license: { tier: LicenseTier; label: string };
    contextWindow: number;
    releaseYear: number;
  };
};

export const families: Family[] = [
  {
    id: "muse-glimmer",
    directory: {
      slug: "muse-glimmer", name: "Muse Glimmer 1.5", author: "Meta (Meta Superintelligence Labs)", origin: "United States", license: "Apache 2.0",
      paramSizes: ["30B dense (29.6B, with a built-in vision encoder)"],
      contextWindow: "1M tokens",
      bestFor: ["Agentic coding", "Local agents", "24 GB GPUs", "Multimodal workflows"],
      notes: "December 18, 2026. Same 30B dense architecture as Muse Glimmer 1.0, now with video input and a context of 1,048,576 tokens (up from 131k). Meta reports 74.1 on DeepSWE v1.1 against 63.0 for Qwen4-35B-A3B, and Artificial Analysis puts it at 34 on its Intelligence Index, the highest score for an open model under 40B parameters. The same index also shows a quirk: on its knowledge test it declines 51% of questions, so it hallucinates less than 1.0 but also knows less, which matters if you want factual recall rather than code. Meta publishes BF16, INT4 and NVFP4 checkpoints plus DFlash-2 drafters for speculative decoding; unsloth publishes the GGUF ladder. Text runs on stock llama.cpp; images and video need build b13489 or later and the 1.5 mmproj file. Ollama has it from the 0.40.25 pre-release.",
      url: "https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B", releaseYear: 2026
    },
    pickerMeta: { family: "Muse Glimmer 1.5", origin: "Meta · United States", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "inkling-2",
    directory: {
      slug: "inkling-2-mini", name: "Inkling 2 Mini", author: "Thinking Machines Lab", origin: "United States", license: "Apache 2.0 (plus an acceptable use policy)",
      paramSizes: ["26.4B-A3.4B looped MoE (about 5.4B effective active)"],
      contextWindow: "1M tokens",
      bestFor: ["Fast local inference", "Apple Silicon", "24 GB GPUs", "Tool calling"],
      notes: "November 20, 2026. A looped mixture-of-experts: 24 layers of weights, with the middle 12 run three times per token, so each token sees 48 layer passes and about 5.4B effective active parameters out of 26.4B. Routes each token to 8 of 128 experts, reads text and images, and ships as a single checkpoint of about 20 GB in mixed NVFP4 and MXFP8. Stock llama.cpp supports it since November 21 (inkling2_loop); ggml-org publishes the GGUF files. Thinking Machines' own table puts it level with Qwen3.8-27B on SWE-bench Verified (79.2%, vendor harness); on independent agentic-coding leaderboards it sits well below Muse Glimmer 1.5, but it answers much faster. The big sibling, Inkling 2 Small, is a 594B model.",
      url: "https://huggingface.co/thinkingmachines/Inkling-2-Mini", releaseYear: 2026
    },
    pickerMeta: { family: "Inkling 2 Mini", origin: "Thinking Machines Lab · United States", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "qwen-4",
    directory: {
      slug: "qwen-4", name: "Qwen4", author: "Alibaba (Qwen team)", origin: "China", license: "Apache 2.0",
      paramSizes: ["35B-A3B MoE (plus 20B n-gram table and 2B MTP)"],
      contextWindow: "1M tokens",
      bestFor: ["Long context", "Agentic workflows", "Multimodal workflows", "Apple Silicon"],
      notes: "December 2026, the first open model of the Qwen4 series (the flagship Qwen4-Max stays closed). A mixture-of-experts with about 3B active per token, built on three linear-attention (Gated DeltaNet) layers for each sparse-attention layer, which keeps the cache small enough for a native 1M-token context. On top of the 35B sits a 20B n-gram embedding table (\"Engram\") that llama.cpp reads from disk as needed instead of holding it in GPU memory, so the memory you need is well below the download size. Stock llama.cpp supports it since pull request 33626 (merged December 3, architecture qwen4exp); Ollama and LM Studio need their next updates. Reads images and video. Benchmarks on the card are partly Qwen's own and partly cited from Artificial Analysis.",
      url: "https://huggingface.co/Qwen/Qwen4-35B-A3B", releaseYear: 2026
    },
    pickerMeta: { family: "Qwen4", origin: "Alibaba · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "qwen-3-8",
    directory: {
      slug: "qwen-3-8", name: "Qwen 3.8", author: "Alibaba (Qwen team)", origin: "China",
      license: "Apache 2.0 on the 27B; custom Qwen licence on the 2.4T MoE",
      paramSizes: ["27B dense", "2.4T-A95B MoE"],
      contextWindow: "262k tokens",
      bestFor: ["Coding", "Multimodal workflows", "Multilingual", "Local workstations"],
      notes: "August 2026, and the most-liked open-weight release of the summer. The 27B is dense, Apache 2.0, natively multimodal, and had GGUF builds from unsloth and bartowski within days — which makes it the current default for a 24 GB card. Prism ML's Bonsai 2 build squeezes the same 27B into about 6 GB, provided you run it on their llama.cpp fork. The 2.4T MoE sibling is frontier-scale and carries a different licence.",
      url: "https://huggingface.co/Qwen/Qwen3.8-27B", releaseYear: 2026
    },
    pickerMeta: { family: "Qwen 3.8", origin: "Alibaba · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "deepseek-v4-1-flash",
    directory: {
      slug: "deepseek-v4-1-flash", name: "DeepSeek V4.1 Flash", author: "DeepSeek AI", origin: "China", license: "MIT",
      paramSizes: ["552B MoE backbone (8B active in prefill, 16B in decode) plus a 196B Engram memory"],
      contextWindow: "1M tokens",
      bestFor: ["Agentic coding", "Long documents", "Multimodal workflows", "High-memory workstations"],
      notes: "October 2026: the DeepSeek 4.1 generation, followed shortly by the 1017 checkpoint listed here. A new architecture rather than a V4 refresh: natively multimodal, a causal encoder-decoder design that cuts the KV cache to about a quarter of V4 Flash, and a 196B Engram memory read by sparse lookup. unsloth's GGUF files run from about 250 GB on disk (UD-IQ1_M) to 501 GB (UD-Q4_K_XL), Engram included, and unsloth says the 1-bit build runs on a machine with 128 GB of RAM or more. Stock llama.cpp runs it since build b11870 (October 25, 2026). The most downloaded GGUF is ISTA-DASLab's GSQ-RCO build, which uses that upstream layout: IQ2_XXS is 249 GB, of which 111 GB is a shared Engram file that llama.cpp keeps memory-mapped on disk. Not in the picker yet, because that build needs the Engram file linked in by hand as a sixth shard, a step the picker's commands do not cover.",
      url: "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017", releaseYear: 2026
    },
    pickerMeta: { family: "DeepSeek V4.1 Flash", origin: "DeepSeek · China", license: { tier: "permissive", label: "MIT" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "deepseek-v4-flash",
    directory: {
      slug: "deepseek-v4-flash", name: "DeepSeek V4 Flash", author: "DeepSeek AI", origin: "China", license: "MIT",
      paramSizes: ["304B-A13B MoE (284B before the DSpark decoder)"],
      contextWindow: "1M tokens (65k native, extended 16x with YaRN)",
      bestFor: ["Agentic coding", "Long documents", "High-memory workstations"],
      notes: "Superseded on capability by DeepSeek V4.1 Flash in October 2026, but still the simplest large DeepSeek to install: the files download and load as they are, with no extra steps. 256 routed experts with 6 active per token means roughly 13B parameters fire on any given token, so it answers far faster than 304B suggests. The 0731 checkpoint supersedes the June preview and carries a DSpark speculative-decoding module, which is where the extra weights over the 284B base come from. Weights ship natively in FP8, so a Q8 build costs only about 7 GB more than Q4.",
      url: "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731", releaseYear: 2026
    },
    pickerMeta: { family: "DeepSeek V4 Flash", origin: "DeepSeek · China", license: { tier: "permissive", label: "MIT" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "glm-5-3-flash",
    directory: {
      slug: "glm-5-3-flash", name: "GLM-5.3-Flash", author: "Z.ai (Zhipu)", origin: "China", license: "MIT",
      paramSizes: ["321B MoE (18B active)"],
      contextWindow: "1M tokens (three linear-attention layers for every sparse one)",
      bestFor: ["Agentic coding", "Multimodal workflows", "High-memory workstations"],
      notes: "Late August 2026, and the first natively multimodal GLM. A new base model rather than a GLM-5.2 derivative, MIT licensed, and at 5 million downloads the most pulled GLM on the Hub. unsloth's GGUF builds run from about 98 GB (UD-IQ1_M) through 109 GB (UD-Q2_K_XL) to 200 GB (UD-Q4_K_XL), which puts it in the same 128 GB class as DeepSeek V4 Flash. Stock llama.cpp supports it since build b11279 (September 30, 2026), under the architecture name glm5-next. GGUF files made before that for unsloth's earlier pull request say glm5next and do not load on it; the current files in unsloth's main folders carry glm5-next (we read the headers of UD-IQ1_M, UD-Q2_K_XL, UD-IQ3_XXS and UD-Q4_K_XL in November), even though unsloth's model card still points to the old pull request. In the picker from 128 GB of memory with UD-IQ1_M.",
      url: "https://huggingface.co/zai-org/GLM-5.3-Flash", releaseYear: 2026
    },
    pickerMeta: { family: "GLM-5.3-Flash", origin: "Z.ai · China", license: { tier: "permissive", label: "MIT" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "ornith-1-5",
    directory: {
      slug: "ornith-1-5", name: "Ornith 1.5", author: "ornith-ai", origin: "Not stated on the model card", license: "MIT",
      paramSizes: ["9B dense", "35B-A3B MoE", "397B MoE"],
      contextWindow: "262k tokens",
      bestFor: ["Agentic coding", "Multimodal workflows", "Consumer GPUs"],
      notes: "August 2026. Unlike Ornith 1.0, which shipped with no model card at all, 1.5 documents its lineage (continued pretraining and reinforcement learning on top of Qwen 3.5 and Gemma 4) and publishes benchmarks, all vendor-run. The 9B and 35B-A3B keep the Qwen 3.5 architecture, so the official GGUF files run on stock llama.cpp. Download counts are very high and like counts unusually thin for the traffic, roughly one like per 7,900 downloads on the 35B GGUF; we list the model because its licence and lineage now check out, and we still cannot explain that ratio. The 397B is a single 244 GB file at Q4_K_M.",
      url: "https://huggingface.co/ornith-ai/Ornith-1.5-35B-A3B", releaseYear: 2026
    },
    pickerMeta: { family: "Ornith 1.5", origin: "ornith-ai · origin not stated", license: { tier: "permissive", label: "MIT" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "mimo-v2-6-flash",
    directory: {
      slug: "mimo-v2-6-flash", name: "MiMo-V2.6-Flash", author: "Xiaomi (MiMo team)", origin: "China", license: "MIT",
      paramSizes: ["309B MoE (15B active)"],
      contextWindow: "1M tokens",
      bestFor: ["Agentic coding", "Multimodal workflows (text, image, video, audio)", "High-memory workstations"],
      notes: "September 2026. The efficiency-balanced checkpoint of the MiMo 2.6 generation (V2.6): 309B total with 15B active, text, image, video and audio in one model, and a 1M context thanks to a mostly sliding-window backbone. ggml-org publishes the GGUF conversion, which means stock llama.cpp runs it: Q2_K is about 126 GB and MXFP4, which keeps the experts at their native precision, about 167 GB. That puts it just past a 128 GB machine and comfortably inside 192 GB. Benchmarks on the card are Xiaomi's own.",
      url: "https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL", releaseYear: 2026
    },
    pickerMeta: { family: "MiMo V2.6 Flash", origin: "Xiaomi · China", license: { tier: "permissive", label: "MIT" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "minimax-m2-7",
    directory: {
      slug: "minimax-m2-7", name: "MiniMax M2.7", author: "MiniMax", origin: "China",
      license: "MiniMax non-commercial licence (commercial use needs written permission)",
      paramSizes: ["229B MoE (8 of 256 experts per token)"],
      contextWindow: "205k tokens",
      bestFor: ["Agentic coding", "Personal self-hosting", "High-memory workstations"],
      notes: "April 2026, and still one of the most downloaded large models on the Hub. Read the licence before anything else: personal use, self-hosted deployment for your own coding and agents, and non-profit research are explicitly free, while any commercial use needs prior written authorisation from MiniMax. unsloth's GGUF builds run from about 75 GB (UD-Q2_K_XL) to 141 GB (UD-Q4_K_XL), so a 96 or 128 GB machine can hold it. Not in the picker, because the picker's licence filter cannot yet express 'free at home, not at work'.",
      url: "https://huggingface.co/MiniMaxAI/MiniMax-M2.7", releaseYear: 2026
    },
    pickerMeta: { family: "MiniMax M2.7", origin: "MiniMax · China", license: { tier: "non-commercial", label: "Non-commercial" }, contextWindow: 204_800, releaseYear: 2026 }
  },
  {
    id: "qwen-3-6",
    directory: {
      slug: "qwen-3-6", name: "Qwen 3.6", author: "Alibaba (Qwen team)", origin: "China",
      license: "Apache 2.0 on official open-weight checkpoints",
      paramSizes: ["27B dense", "35B-A3B MoE", "additional large MoE variants"],
      contextWindow: "262k native on 27B; long-context extensions available",
      bestFor: ["Coding", "Multimodal workflows", "Multilingual", "Local workstations"],
      notes: "The previous open-weight Qwen generation, still widely deployed and the base for most community quantization work, including the first-generation 1-bit and ternary Bonsai builds. Qwen 3.8 supersedes it for new installs, and Bonsai 2 has moved to the 3.8 base.",
      url: "https://huggingface.co/Qwen/Qwen3.6-27B", releaseYear: 2026
    },
    pickerMeta: { family: "Qwen 3.6", origin: "Alibaba · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "qwen-3-5",
    directory: {
      slug: "qwen-3-5", name: "Qwen 3.5", author: "Alibaba (Qwen team)", origin: "China", license: "Apache 2.0",
      paramSizes: ["2B", "9B", "27B", "35B-A3B MoE", "122B-A10B MoE", "397B-A17B MoE"],
      contextWindow: "262k native; selected variants support longer contexts",
      bestFor: ["Multimodal", "Multilingual", "Code", "Cost-sensitive deployments"],
      notes: "Released in 2026. The smaller checkpoints remain excellent local choices when Qwen 3.6 is too large.",
      url: "https://huggingface.co/Qwen/Qwen3.5-27B", releaseYear: 2026
    },
    pickerMeta: { family: "Qwen 3.5", origin: "Alibaba · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "gemma-4",
    directory: {
      slug: "gemma-4", name: "Gemma 4", author: "Google DeepMind", origin: "United States", license: "Apache 2.0",
      paramSizes: ["E2B", "E4B", "12B", "26B-A4B MoE", "31B dense"], contextWindow: "128k–256k depending on checkpoint",
      bestFor: ["On-device inference", "Multimodal", "Consumer GPUs", "Workstations"],
      notes: "Multimodal family spanning edge through workstation hardware. The 26B-A4B model activates about 4B parameters per token while retaining a 26B memory footprint.",
      url: "https://huggingface.co/google/gemma-4-31B", releaseYear: 2026
    },
    pickerMeta: { family: "Gemma 4", origin: "Google DeepMind · United States", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 256_000, releaseYear: 2026 }
  },
  {
    id: "mistral-small-4",
    directory: {
      slug: "mistral-small-4", name: "Mistral Small 4", author: "Mistral AI", origin: "France (EU)", license: "Apache 2.0",
      paramSizes: ["119B MoE (6.5B active)"], contextWindow: "256k tokens",
      bestFor: ["Reasoning", "Coding agents", "Multimodal workflows", "EU-friendly deployments"],
      notes: "Combines instruct, reasoning and coding modes in one multimodal MoE model. Low active parameters help compute speed, but the full weights still determine memory use.",
      url: "https://huggingface.co/mistralai/Mistral-Small-4-119B-2603", releaseYear: 2026
    },
    pickerMeta: { family: "Mistral Small 4", origin: "Mistral AI · France", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 256_000, releaseYear: 2026 }
  },
  {
    id: "mistral-medium-3-5",
    directory: {
      slug: "mistral-medium-3-5", name: "Mistral Medium 3.5", author: "Mistral AI", origin: "France (EU)", license: "Modified MIT / repository terms",
      paramSizes: ["128B dense"], contextWindow: "256k tokens", bestFor: ["EU-friendly deployments", "Coding", "Reasoning", "Long context"],
      notes: "Dense 128B multimodal model. Local deployment is memory-heavy and generally workstation-class.",
      url: "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B", releaseYear: 2026
    },
    pickerMeta: { family: "Mistral Medium 3.5", origin: "Mistral AI · France", license: { tier: "open-weight", label: "Modified MIT / repository terms" }, contextWindow: 256_000, releaseYear: 2026 }
  },
  {
    id: "mistral-5",
    directory: {
      slug: "mistral-5-nano", name: "Mistral 5 Nano (NemoChonk Nano)", author: "Mistral AI with NVIDIA", origin: "France (EU)",
      license: "Mistral 5 Ecosystem Open-Weight License (modified MIT; model-as-a-service providers and companies above 1 billion dollars of annual revenue need a separate agreement)",
      paramSizes: ["95B-A7B MoE (Preview)"],
      contextWindow: "1M tokens",
      bestFor: ["64 GB workstations", "Agentic coding", "Long context", "Multimodal workflows"],
      notes: "December 17, 2026, released as a preview. Pretrained jointly by Mistral and NVIDIA's Nemotron team, it has 95.2B parameters with about 6.7B active per token (512 routed experts, 10 active), reads text and images and has a 1M-token context. Artificial Analysis scores it 36 on its Intelligence Index. Mistral rates the MXFP4 checkpoint (about 63 GB) for a single H100 or H200, and despite the name the whole model does not fit a 24 GB card: the smallest unsloth GGUF is 26.8 GB. Being a mixture-of-experts, it still runs well on one by keeping the experts it is not using in system RAM: with 64 GB of RAM, community tests on an RTX 3090 report about 39 tokens per second with stock llama.cpp and close to 78 with engines that swap experts onto the GPU while generating (Atomic Chat's own figures, 4K prompt, no speculative decoding). Stock llama.cpp supports it from b13445 (pull request 35028, December 17); Ollama from 0.40.25. Its bigger sibling, Mistral 5 Flash, is 422B-A24B.",
      url: "https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview", releaseYear: 2026
    },
    pickerMeta: { family: "Mistral 5 Nano", origin: "Mistral AI · France", license: { tier: "open-weight", label: "Mistral 5 Ecosystem Open-Weight License" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "phi-4",
    directory: {
      slug: "phi-4", name: "Phi-4 family", author: "Microsoft Research", origin: "United States", license: "MIT",
      paramSizes: ["Phi-4 Mini 3.8B", "Phi-4 14B", "reasoning variants"], contextWindow: "Varies by checkpoint",
      bestFor: ["Edge devices", "Reasoning per parameter", "Cost-sensitive inference"],
      notes: "Verified Microsoft Phi family. RunLocal does not list an unverified Phi-5 family.",
      url: "https://huggingface.co/microsoft", releaseYear: 2025
    },
    pickerMeta: { family: "Phi-4", origin: "Microsoft · United States", license: { tier: "permissive", label: "MIT" }, contextWindow: 128_000, releaseYear: 2025 }
  },
  {
    id: "llama-4",
    directory: {
      slug: "llama-4", name: "Llama 4 (Scout & Maverick)", author: "Meta AI", origin: "United States", license: "Llama Community License (custom)",
      paramSizes: ["Scout 109B MoE", "Maverick 400B MoE"], contextWindow: "Up to 10M tokens (Scout)",
      bestFor: ["Long-context retrieval", "Codebase-scale RAG", "General reasoning"],
      notes: "Meta's open-weight family. Custom licensing applies; Scout and Maverick are MoE models with much smaller active parameter counts than total weights.",
      url: "https://llama.meta.com", releaseYear: 2025
    },
    pickerMeta: { family: "Llama", origin: "Meta · United States", license: { tier: "open-weight", label: "Llama Community License" }, contextWindow: 128_000, releaseYear: 2025 }
  },
  {
    id: "gpt-oss",
    directory: {
      slug: "gpt-oss", name: "gpt-oss (20B & 120B)", author: "OpenAI", origin: "United States", license: "Apache 2.0",
      paramSizes: ["20B MoE (MXFP4 weights)", "120B MoE"], contextWindow: "131k tokens",
      bestFor: ["General assistant work", "Reasoning", "Consumer GPUs"],
      notes: "OpenAI's open-weight release and, by download count, the most used open model of the past year. Ships natively in MXFP4, so the 20B fits a 16 GB card at the precision it was trained for. Apache 2.0, no usage caps, no licence acceptance step.",
      url: "https://huggingface.co/openai/gpt-oss-20b", releaseYear: 2025
    },
    pickerMeta: { family: "gpt-oss", origin: "OpenAI · United States", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 131_072, releaseYear: 2025 }
  },
  {
    id: "nemotron-3-5",
    directory: {
      slug: "nemotron-3-5-lightning", name: "Nemotron 3.5 Lightning", author: "NVIDIA", origin: "United States",
      license: "NVIDIA Open Model License (custom — read before commercial use)",
      paramSizes: ["30B-A3B hybrid Mamba/MoE (~3B active)"], contextWindow: "262k tokens",
      bestFor: ["Fast local inference", "Long documents", "24 GB GPUs"],
      notes: "August 2026. A hybrid Mamba-attention MoE: 31B of weights, roughly 3B active per token, so it answers at small-model speed. GGUF builds come from ggml-org and unsloth. The licence is custom, not OSI-approved.",
      url: "https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16", releaseYear: 2026
    },
    pickerMeta: { family: "Nemotron 3.5 Lightning", origin: "NVIDIA · United States", license: { tier: "open-weight", label: "NVIDIA Open Model License" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "glm-4-7",
    directory: {
      slug: "glm-4-7-flash", name: "GLM-4.7-Flash", author: "Z.ai (Zhipu)", origin: "China", license: "MIT",
      paramSizes: ["31B MoE"], contextWindow: "202k tokens",
      bestFor: ["Bilingual EN/ZH workloads", "Agentic coding", "Workstation GPUs"],
      notes: "The runnable member of the GLM family, and the counterpart to the frontier-scale GLM-5.3: MIT licensed, 200k context, mature GGUF ecosystem, and one of the strongest agentic-coding models that fits on a single workstation GPU.",
      url: "https://huggingface.co/zai-org/GLM-4.7-Flash", releaseYear: 2026
    },
    pickerMeta: { family: "GLM 4.7", origin: "Z.ai · China", license: { tier: "permissive", label: "MIT" }, contextWindow: 202_752, releaseYear: 2026 }
  },
  {
    id: "lfm2-5",
    directory: {
      slug: "lfm2-5", name: "LFM2.5", author: "Liquid AI", origin: "United States",
      license: "LFM Open License v1.0 (no commercial use above 10 million dollars of annual revenue)",
      paramSizes: ["2.6B", "24B-A2B MoE"], contextWindow: "131k tokens",
      bestFor: ["Edge deployments", "Phones", "Low-memory laptops", "Local agents"],
      notes: "July 2026. A convolution-attention hybrid built for edge hardware, covering 16 languages. The 24B-A2B (November 2026) is the largest and last LFM2.5: a reasoning MoE with about 2.45B active parameters that always thinks before answering, which keeps it quick even on CPU. Liquid publishes its own GGUF files, including quantization-aware (QAD) Q4_0 and Q2_K_L builds. Licence is the LFM Open License v1.0: commercial use is not licensed for companies with annual revenue of 10 million dollars or more.",
      url: "https://huggingface.co/LiquidAI/LFM2.5-2.6B", releaseYear: 2026
    },
    pickerMeta: { family: "LFM2.5", origin: "Liquid AI · United States", license: { tier: "open-weight", label: "LFM Open License v1.0" }, contextWindow: 131_072, releaseYear: 2026 }
  },
  {
    id: "lfm3",
    directory: {
      slug: "lfm3", name: "LFM3", author: "Liquid AI", origin: "United States",
      license: "LFM Open License v1.0 (no commercial use above 10 million dollars of annual revenue)",
      paramSizes: ["1.7B"], contextWindow: "256k tokens",
      bestFor: ["Local agents", "Tool calling", "Phones", "Fine-tuning"],
      notes: "November 2026. A 1.73B text model on a new three-way hybrid (13 short-convolution, 5 sliding-window and 6 global attention layers) with a 256k context and 16 languages, Italian included. Official GGUF files run on stock llama.cpp from build b11960 (v0.8.0), Ollama 0.40.12 and LM Studio; the NVFP4 file needs b12088 and gives wrong output on older builds, so we leave it out. Liquid itself advises against agentic coding and long multi-step reasoning at this size.",
      url: "https://huggingface.co/LiquidAI/LFM3-1.7B", releaseYear: 2026
    },
    pickerMeta: { family: "LFM3", origin: "Liquid AI · United States", license: { tier: "open-weight", label: "LFM Open License v1.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "nanbeige-4-3",
    directory: {
      slug: "nanbeige-4-3", name: "Nanbeige4.3", author: "Nanbeige", origin: "China", license: "Apache 2.0",
      paramSizes: ["33B dense"], contextWindow: "512k tokens (per config)",
      bestFor: ["Agentic coding", "Workstation GPUs", "Bilingual EN/ZH workloads"],
      notes: "October 2026. A dense 33B on the plain Llama architecture, so bartowski's GGUF files run on stock llama.cpp with nothing special. Nanbeige calls it the teacher for smaller Nanbeige4.3 models to come and reports agentic-coding scores above Qwen3.8-27B (DeepSWE 65.5 against 42.5), though slightly below it on SWE-Bench Pro; all vendor-run and not yet reproduced. It always opens a think block.",
      url: "https://huggingface.co/Nanbeige/Nanbeige4.3-33B", releaseYear: 2026
    },
    pickerMeta: { family: "Nanbeige4.3", origin: "Nanbeige · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 524_288, releaseYear: 2026 }
  },
  {
    id: "flint",
    directory: {
      slug: "flint", name: "Recursive Flint", author: "Recursive", origin: "Not stated on the model card", license: "Apache 2.0",
      paramSizes: ["39.8B-A2.5B MoE"], contextWindow: "262k tokens",
      bestFor: ["Agentic coding", "Consumer GPUs", "Apple Silicon"],
      notes: "October 2026. A mixture-of-experts coding model trained from scratch, 39.8B total with about 2.5B active per token, mixing sliding-window and full attention. The official card only covers SGLang on a single B300 or H200; bartowski's GGUF files declare the flint architecture, which stock llama.cpp supports (his conversions use build b11804). Benchmark figures on the card are the vendor's.",
      url: "https://huggingface.co/RecursiveSI/flint", releaseYear: 2026
    },
    pickerMeta: { family: "Flint", origin: "Recursive · origin not stated", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "minicpm5",
    directory: {
      slug: "minicpm5-1b", name: "MiniCPM5 (1B and 2B)", author: "OpenBMB", origin: "China", license: "Apache 2.0",
      paramSizes: ["1B", "2.5B dense (sold as 2B)"], contextWindow: "131k tokens", bestFor: ["On-device inference", "Edge deployments", "Low-memory hardware", "Tool calling"],
      notes: "Edge-first family for phones and low-memory laptops. The 2B arrived in September 2026 with the same training recipe scaled up, official GGUF files from OpenBMB, and tool calling in the chat template; its Q4_K_M file is about 1.6 GB. OpenBMB reports it competitive with 4B-class models on coding and maths, a vendor figure worth testing before relying on it.", url: "https://huggingface.co/openbmb/MiniCPM5-2B", releaseYear: 2026
    },
    pickerMeta: { family: "MiniCPM5", origin: "OpenBMB · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 128_000, releaseYear: 2026 }
  },
  {
    id: "spark-x2-5",
    directory: {
      slug: "spark-x2-5", name: "Spark-X2.5 and X2.6", author: "XHToken", origin: "Not stated on the model card", license: "Apache 2.0",
      paramSizes: ["1.7B (X2.5)", "4B (X2.6)"],
      contextWindow: "1M tokens",
      bestFor: ["Edge deployments", "Multilingual (200+ languages)", "Low-memory laptops", "Tool calling"],
      notes: "Spark-X2.6-4B (late October 2026) keeps the X2.5 architecture and improves only the post-training; the 1.7B stays on X2.5 until X2.6 ships GGUF files for it. Two small dense models with a hybrid attention design (three sliding-window layers for every full-attention layer) that keeps a 1M context affordable. Official GGUF files from XHToken; the architecture is new, so you need llama.cpp build b10828 or later, Ollama 0.34.1 or later, or LM Studio runtime 2.34.0 or later. Quality claims on the card are the vendor's.",
      url: "https://huggingface.co/XHToken/Spark-X2.6-4B", releaseYear: 2026
    },
    pickerMeta: { family: "Spark-X", origin: "XHToken", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 1_048_576, releaseYear: 2026 }
  },
  {
    id: "xing-4-0",
    directory: {
      slug: "xing-4-0", name: "Xing4.0-29B-A4B", author: "China Telecom AI (XingChen-AGI, formerly TeleChat)", origin: "China", license: "Apache 2.0",
      paramSizes: ["29B MoE (4B active)"],
      contextWindow: "256k tokens (512k with extension)",
      bestFor: ["Agentic coding", "24 GB GPUs", "Domain fine-tuning"],
      notes: "September 2026, and the first model of this size trained entirely on Huawei Ascend hardware. The official GGUF is a single 18 GB IQ4_NL file that fits a 24 GB card. Not in the picker: the architecture is custom and the official guide builds llama.cpp from a dedicated xing4_0-port branch, which we do not print commands for. vLLM, SGLang and KTransformers support it directly.",
      url: "https://huggingface.co/XingChen-AGI/Xing4.0-29B-A4B", releaseYear: 2026
    },
    pickerMeta: { family: "Xing4.0", origin: "China Telecom · China", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 262_144, releaseYear: 2026 }
  },
  {
    id: "velvet-2",
    directory: {
      slug: "velvet2-12b", name: "Velvet2-12B-A2.7B", author: "Almawave Labs", origin: "Italy (EU)", license: "Apache 2.0",
      paramSizes: ["12.6B-A2.7B MoE"],
      contextWindow: "131k tokens",
      bestFor: ["Italian and EU languages", "Public-sector AI", "Tool calling", "RAG"],
      notes: "December 22, 2026. Trained from scratch on about 7 trillion tokens on the Leonardo supercomputer at CINECA, covering all 24 official EU languages. A sparse MoE with 30 layers and 64 experts (8 active per token), multi-token prediction and a switch between fast answers and reasoning; Almawave says it reasons directly in Italian, Spanish, French, German and Portuguese instead of going through English. Its benchmark tables, run by Almawave against other European and international open models, show it ahead on reading comprehension (SQuAD 77.8). Not in the picker yet: the weights are BF16 only (25.3 GB, so they do not fit a 24 GB card unquantized), the architecture (velvet_moe) needs custom code in transformers or the vLLM plugin shipped in the repository, llama.cpp does not support it and no GGUF exists. The Hugging Face repository asks you to accept its terms before downloading (approval is automatic). Once 4-bit builds appear it should need well under 10 GB.",
      url: "https://huggingface.co/AlmawaveLabs/Velvet2-12B-A2.7B", releaseYear: 2026
    },
    pickerMeta: { family: "Velvet2", origin: "Almawave Labs · Italy", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 131_072, releaseYear: 2026 }
  },
  {
    id: "eurollm",
    directory: {
      slug: "eurollm-22b", name: "EuroLLM-22B", author: "EuroLLM Consortium", origin: "European Union", license: "Apache 2.0",
      paramSizes: ["1.7B", "9B", "22B"], contextWindow: "32k tokens", bestFor: ["EU language coverage", "Public-sector AI", "Research"],
      notes: "Transparent European family covering all 24 EU official languages plus additional languages.", url: "https://huggingface.co/utter-project", releaseYear: 2025
    },
    pickerMeta: { family: "EuroLLM", origin: "European Union", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 32_000, releaseYear: 2025 }
  },
  {
    id: "olmo-3",
    directory: {
      slug: "olmo-3", name: "Olmo 3 / 3.1", author: "Allen Institute for AI", origin: "United States (non-profit)", license: "Apache 2.0",
      paramSizes: ["7B", "32B (Instruct and Think variants)"], contextWindow: "65k tokens", bestFor: ["Reproducible research", "Auditable training", "Education"],
      notes: "Weights, data, training code and intermediate checkpoints are public; transparency is the differentiator. Olmo 3.1 (December 2025) added reasoning-tuned Think variants at 7B and 32B, so the transparency argument costs far less capability than it did with OLMo 2.", url: "https://allenai.org/olmo", releaseYear: 2025
    },
    pickerMeta: { family: "Olmo 3", origin: "Allen Institute for AI · United States", license: { tier: "permissive", label: "Apache 2.0" }, contextWindow: 65_536, releaseYear: 2025 }
  }
];

const familyMap = new Map(families.map((f) => [f.id, f]));

export const hardwareProfiles: HardwareProfile[] = [
  { id: "minicpm5-1b", familyId: "minicpm5", variant: "1B", paramBillions: 1, isMoE: false, useCase: { general: 5, code: 4, longContext: 5, math: 4 }, hfPath: "openbmb/MiniCPM5-1B", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 1.0 }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 1.2 }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 1.6 }] },
  { id: "minicpm5-2b", familyId: "minicpm5", variant: "2B", paramBillions: 2.5, isMoE: false, contextWindow: 131_072, useCase: { general: 6, code: 6, longContext: 6, math: 6 }, hfPath: "openbmb/MiniCPM5-2B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 2.0, path: "MiniCPM5-2B-Q4_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 3.2, path: "MiniCPM5-2B-Q8_0.gguf" }], notes: "Official OpenBMB GGUF files, Q4_K_M and Q8_0 only. Dense 2.5B with a 131k context, small enough for a phone-class device or any laptop." },
  { id: "spark-x2-5-1-7b", familyId: "spark-x2-5", variant: "X2.5 1.7B", paramBillions: 1.7, isMoE: false, useCase: { general: 5, code: 4, longContext: 6, math: 4 }, hfPath: "XHToken/Spark-X2.5-1.7B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 1.5, path: "Spark-X2.5-1.7B-Q4_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 2.4, path: "Spark-X2.5-1.7B-Q8_0.gguf" }], notes: "Needs llama.cpp b10828 or later: older builds do not know the spark2_5 architecture." },
  { id: "spark-x2-6-4b", familyId: "spark-x2-5", variant: "X2.6 4B", paramBillions: 4.1, isMoE: false, useCase: { general: 7, code: 7, longContext: 7, math: 6 }, hfPath: "XHToken/Spark-X2.6-4B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 4.1, path: "Spark-X2.6-4B-Q4_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 5.2, path: "Spark-X2.6-4B-Q8_0.gguf" }], notes: "Same architecture as X2.5, so it needs the same llama.cpp b10828 or later. The official Q4_K_M is 3.5 GB, almost a gigabyte more than the X2.5 file." },
  { id: "phi-4-mini-3-8b", familyId: "phi-4", variant: "Mini 3.8B", paramBillions: 3.8, isMoE: false, useCase: { general: 7, code: 7, longContext: 5, math: 8 }, ollamaTag: "phi4-mini:3.8b", hfPath: "unsloth/Phi-4-mini-instruct-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 3.5, path: "Phi-4-mini-instruct-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 4.0, path: "Phi-4-mini-instruct-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 5.5, path: "Phi-4-mini-instruct.Q8_0.gguf" }] },
  { id: "qwen-3-5-9b", familyId: "qwen-3-5", variant: "9B", paramBillions: 9, isMoE: false, useCase: { general: 8, code: 8, longContext: 9, math: 8 }, ollamaTag: "qwen3.5:9b", hfPath: "unsloth/Qwen3.5-9B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 6.0, path: "Qwen3.5-9B-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 7.0, path: "Qwen3.5-9B-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 10.0, path: "Qwen3.5-9B-Q8_0.gguf" }] },
  { id: "phi-4-14b", familyId: "phi-4", variant: "14B", paramBillions: 14, isMoE: false, contextWindow: 16_000, useCase: { general: 8, code: 8, longContext: 5, math: 9 }, ollamaTag: "phi4:14b", hfPath: "bartowski/phi-4-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 9, path: "phi-4-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 10.5, path: "phi-4-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 16, path: "phi-4-Q8_0.gguf" }] },
  { id: "gemma-4-12b", familyId: "gemma-4", variant: "12B", paramBillions: 12, isMoE: false, useCase: { general: 8, code: 7, longContext: 9, math: 7 }, ollamaTag: "gemma4:12b", hfPath: "google/gemma-4-12B-it-qat-q4_0-gguf", quants: [{ name: "Q4_0", qualityBucket: "high", memoryGb: 7, path: "gemma-4-12b-it-qat-q4_0.gguf" }], notes: "Google publishes one quantization-aware-trained q4_0 build rather than a ladder of quants, so the single entry is the whole offering." },
  { id: "qwen-3-6-27b", familyId: "qwen-3-6", variant: "27B", paramBillions: 27, isMoE: false, useCase: { general: 9, code: 9, longContext: 9, math: 9 }, ollamaTag: "qwen3.6:27b", hfPath: "unsloth/Qwen3.6-27B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 17, path: "Qwen3.6-27B-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 20, path: "Qwen3.6-27B-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 29, path: "Qwen3.6-27B-Q8_0.gguf" }], notes: "Current open-weight Qwen generation for workstation-class local inference." },
  { id: "qwen-3-6-27b-ternary-bonsai", familyId: "qwen-3-6", variant: "27B (Ternary Bonsai, 1.71-bit)", paramBillions: 27, isMoE: false, useCase: { general: 9, code: 9, longContext: 9, math: 9 }, hfPath: "prism-ml/Ternary-Bonsai-27B-gguf", quants: [{ name: "Q2_0", qualityBucket: "medium", memoryGb: 8, path: "Ternary-Bonsai-27B-Q2_0.gguf", forkRepo: "https://github.com/PrismML-Eng/llama.cpp" }, { name: "Q2_g64", qualityBucket: "medium", memoryGb: 8.5, path: "Ternary-Bonsai-27B-Q2_g64.gguf" }], notes: "Prism ML's ternary requantization of Qwen3.6-27B: a 27B that fits where a 9B used to. Apache 2.0, and the whole language stack is genuinely ternary rather than low-bit with high-precision escape hatches. Vendor-reported: 95% of FP16 intelligence retained, 80.49 average across 15 thinking-mode benchmarks. Unverified by us — test it on your own workload before trusting it. The Q2_0 pack needs Prism ML's llama.cpp fork; Q2_g64 is the file for upstream llama.cpp." },
  { id: "qwen-3-6-27b-bonsai", familyId: "qwen-3-6", variant: "27B (Bonsai, 1.125-bit)", paramBillions: 27, isMoE: false, useCase: { general: 8, code: 8, longContext: 9, math: 8 }, hfPath: "prism-ml/Bonsai-27B-gguf", quants: [{ name: "Q1_0", qualityBucket: "low", memoryGb: 4.6, path: "Bonsai-27B-Q1_0.gguf" }], notes: "The binary build of the same model: about 3.9 GB on disk, so a 27B on an 8 GB laptop. Vendor-reported 76.11 average across the same 15 benchmarks against the ternary build's 80.49 — the extra compression costs real quality, and this is the tier where you should check the output yourself rather than take the number." },
  { id: "gemma-4-26b-a4b", familyId: "gemma-4", variant: "26B-A4B MoE", paramBillions: 26, activeParamBillions: 4, isMoE: true, useCase: { general: 9, code: 7, longContext: 9, math: 8 }, ollamaTag: "gemma4:26b", hfPath: "google/gemma-4-26B-A4B-it-qat-q4_0-gguf", quants: [{ name: "Q4_0", qualityBucket: "high", memoryGb: 15, path: "gemma-4-26B_q4_0-it.gguf" }], notes: "Quantization-aware-trained q4_0, the only build Google publishes for this size." },
  { id: "gemma-4-31b", familyId: "gemma-4", variant: "31B dense", paramBillions: 31, isMoE: false, useCase: { general: 9, code: 8, longContext: 9, math: 8 }, ollamaTag: "gemma4:31b", hfPath: "google/gemma-4-31B-it-qat-q4_0-gguf", quants: [{ name: "Q4_0", qualityBucket: "high", memoryGb: 18, path: "gemma-4-31B_q4_0-it.gguf" }], notes: "Quantization-aware-trained q4_0, the only build Google publishes for this size." },
  { id: "lfm2-5-2-6b", familyId: "lfm2-5", variant: "2.6B", paramBillions: 2.7, isMoE: false, useCase: { general: 6, code: 4, longContext: 6, math: 4 }, hfPath: "LiquidAI/LFM2.5-2.6B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 2.0, path: "LFM2.5-2.6B-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 2.3, path: "LFM2.5-2.6B-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 3.2, path: "LFM2.5-2.6B-Q8_0.gguf" }], notes: "Convolution-attention hybrid for edge hardware. Liquid publishes its own GGUF files." },
  { id: "lfm2-5-24b-a2b", familyId: "lfm2-5", variant: "24B-A2B MoE", paramBillions: 24, activeParamBillions: 2.5, isMoE: true, contextWindow: 131_072, useCase: { general: 7, code: 6, longContext: 7, math: 7 }, hfPath: "LiquidAI/LFM2.5-24B-A2B-GGUF", quants: [{ name: "QAD-Q2_K_L", qualityBucket: "medium", memoryGb: 10.5, path: "LFM2.5-24B-A2B-QAD-Q2_K_L.gguf" }, { name: "Q4_K_M", qualityBucket: "high", memoryGb: 15.5, path: "LFM2.5-24B-A2B-Q4_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 27, path: "LFM2.5-24B-A2B-Q8_0.gguf" }], notes: "Official Liquid GGUF files. About 2.45B active per token, so it stays fast on CPU and Apple Silicon. QAD-Q2_K_L is trained to recover the 2-bit loss (9.5 GB file). Always reasons before answering. Licence bars commercial use above 10 million dollars of annual revenue." },
  { id: "lfm3-1-7b", familyId: "lfm3", variant: "1.7B", paramBillions: 1.7, isMoE: false, contextWindow: 262_144, useCase: { general: 6, code: 4, longContext: 7, math: 4 }, hfPath: "LiquidAI/LFM3-1.7B-GGUF", quants: [{ name: "QAD-Q4_0", qualityBucket: "high", memoryGb: 1.4, path: "LFM3-1.7B-QAD-Q4_0.gguf" }, { name: "Q4_K_M", qualityBucket: "high", memoryGb: 1.5, path: "LFM3-1.7B-Q4_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 2.3, path: "LFM3-1.7B-Q8_0.gguf" }], notes: "Needs llama.cpp b11960 (v0.8.0) or later, or Ollama 0.40.12. Official Liquid GGUF files; QAD-Q4_0 is trained to recover the 4-bit loss. Built for local agents and tool calling, not for agentic coding. Licence bars commercial use above 10 million dollars of annual revenue." },
  { id: "nanbeige-4-3-33b", familyId: "nanbeige-4-3", variant: "33B", paramBillions: 33, isMoE: false, useCase: { general: 8, code: 9, longContext: 8, math: 8 }, hfPath: "bartowski/Nanbeige_Nanbeige4.3-33B-GGUF", quants: [{ name: "IQ3_M", qualityBucket: "medium", memoryGb: 19, path: "Nanbeige_Nanbeige4.3-33B-IQ3_M.gguf" }, { name: "Q4_K_M", qualityBucket: "high", memoryGb: 22, path: "Nanbeige_Nanbeige4.3-33B-Q4_K_M.gguf" }, { name: "Q6_K", qualityBucket: "high", memoryGb: 30.5, path: "Nanbeige_Nanbeige4.3-33B-Q6_K.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 37, path: "Nanbeige_Nanbeige4.3-33B-Q8_0.gguf" }], notes: "Plain Llama architecture, runs on any recent llama.cpp. The Q4_K_M file is 20.8 GB, tight on a 24 GB card once context is added; IQ3_M (17.8 GB) leaves more room. Benchmarks are the vendor's." },
  { id: "flint-40b-a2-5b", familyId: "flint", variant: "39.8B-A2.5B MoE", paramBillions: 40, activeParamBillions: 2.5, isMoE: true, contextWindow: 262_144, useCase: { general: 7, code: 9, longContext: 8, math: 7 }, hfPath: "bartowski/RecursiveSI_flint-GGUF", quants: [{ name: "IQ3_M", qualityBucket: "medium", memoryGb: 22, path: "RecursiveSI_flint-IQ3_M.gguf" }, { name: "Q4_K_M", qualityBucket: "high", memoryGb: 26.5, path: "RecursiveSI_flint-Q4_K_M.gguf" }, { name: "Q6_K", qualityBucket: "high", memoryGb: 36.5, path: "RecursiveSI_flint-Q6_K.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 44, path: "RecursiveSI_flint-Q8_0.gguf" }], notes: "Needs llama.cpp b11804 or later (flint architecture). About 2.5B active per token, so partial CPU offload stays usable. Give it a large output budget: Recursive recommends at least 32k tokens for hard problems, reasoning included." },
  { id: "gpt-oss-20b", familyId: "gpt-oss", variant: "20B MoE", paramBillions: 21.5, activeParamBillions: 3.6, isMoE: true, useCase: { general: 9, code: 8, longContext: 8, math: 8 }, ollamaTag: "gpt-oss:20b", hfPath: "ggml-org/gpt-oss-20b-GGUF", quants: [{ name: "MXFP4", qualityBucket: "high", memoryGb: 12.5, path: "gpt-oss-20b-MXFP4.gguf" }], notes: "Ships natively in MXFP4, so the headline quantization is the precision it was trained for — it fits a 16 GB card without further loss." },
  { id: "qwen-4-35b-a3b", familyId: "qwen-4", variant: "35B-A3B MoE", paramBillions: 35, activeParamBillions: 3, isMoE: true, contextWindow: 1_048_576, useCase: { general: 9, code: 9, longContext: 10, math: 9 }, hfPath: "unsloth/Qwen4-35B-A3B-GGUF", quants: [{ name: "UD-Q2_K_XL", qualityBucket: "low", memoryGb: 18, path: "UD-Q2_K_XL/Qwen4-35B-A3B-UD-Q2_K_XL-00001-of-00002.gguf" }, { name: "UD-Q3_K_XL", qualityBucket: "medium", memoryGb: 21.5, path: "UD-Q3_K_XL/Qwen4-35B-A3B-UD-Q3_K_XL-00001-of-00002.gguf" }, { name: "UD-Q4_K_XL", qualityBucket: "high", memoryGb: 27, path: "UD-Q4_K_XL/Qwen4-35B-A3B-UD-Q4_K_XL-00001-of-00002.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 41, path: "Q8_0/Qwen4-35B-A3B-Q8_0-00001-of-00002.gguf" }], notes: "Needs a llama.cpp build from December 3, 2026 or later (Qwen4 support, pull request 33626). Each build is two files: the model itself (16.2 GB at UD-Q2_K_XL, 19.4 GB at UD-Q3_K_XL, 24.7 GB at UD-Q4_K_XL) and an n-gram table (11.5 GB, 21.8 GB with Q8_0) that llama.cpp memory-maps and reads from disk, so keep it on a fast SSD. Memory figures count the first file plus context. On a GPU, add -ot per_layer_token_embd=CPU if your build tries to put the table in VRAM." },
  { id: "qwen-3-8-27b", familyId: "qwen-3-8", variant: "27B", paramBillions: 27.8, isMoE: false, useCase: { general: 10, code: 10, longContext: 9, math: 9 }, ollamaTag: "qwen3.8:27b", hfPath: "unsloth/Qwen3.8-27B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 17, path: "Qwen3.8-27B-UD-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 20, path: "Qwen3.8-27B-UD-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 30, path: "Qwen3.8-27B-Q8_0.gguf" }], notes: "Dense, Apache 2.0 and natively multimodal. The current default choice for a 24 GB card; bartowski publishes an imatrix build too." },
  { id: "qwen-3-8-27b-ternary-bonsai-2", familyId: "qwen-3-8", variant: "27B (Ternary Bonsai 2, 1.72-bit)", paramBillions: 27.4, isMoE: false, useCase: { general: 9, code: 9, longContext: 9, math: 9 }, hfPath: "prism-ml/Ternary-Bonsai-2-27B-gguf", quants: [{ name: "PTQ1_0", qualityBucket: "medium", memoryGb: 7, path: "Ternary-Bonsai-2-27B-PTQ1_0.gguf", forkRepo: "https://github.com/PrismML-Eng/llama.cpp" }, { name: "PQ2_0", qualityBucket: "medium", memoryGb: 8.5, path: "Ternary-Bonsai-2-27B-PQ2_0.gguf", forkRepo: "https://github.com/PrismML-Eng/llama.cpp" }], notes: "Prism ML's ternary rebuild of Qwen3.8-27B, September 2026: 5.95 GB (PTQ1_0) or 7.21 GB (PQ2_0) on disk, Apache 2.0. Vendor-reported 84.78 average across 14 thinking-mode benchmarks against 86.32 for FP16, unverified by us. Stock llama.cpp will not run either file: use Prism ML's fork. It is a reasoning model that thinks at length by default, so give it a large output limit (-n 16384) or the answer gets cut off mid-thought." },
  { id: "ornith-1-5-9b", familyId: "ornith-1-5", variant: "9B", paramBillions: 9, isMoE: false, useCase: { general: 8, code: 9, longContext: 8, math: 8 }, hfPath: "ornith-ai/Ornith-1.5-9B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 6.3, path: "Ornith-1.5-9B-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 7.2, path: "Ornith-1.5-9B-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 10.3, path: "Ornith-1.5-9B-Q8_0.gguf" }], notes: "Qwen 3.5 architecture, so stock llama.cpp runs it. Benchmarks on the card are vendor-run." },
  { id: "ornith-1-5-35b-a3b", familyId: "ornith-1-5", variant: "35B-A3B MoE", paramBillions: 36, activeParamBillions: 3, isMoE: true, useCase: { general: 9, code: 9, longContext: 9, math: 8 }, hfPath: "ornith-ai/Ornith-1.5-35B-A3B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 22.5, path: "Ornith-1.5-35B-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 26, path: "Ornith-1.5-35B-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 38.5, path: "Ornith-1.5-35B-Q8_0.gguf" }], notes: "Qwen 3.5 MoE architecture with about 3B active per token. The Q4_K_M file alone is 21.7 GB, which is tight on a 24 GB card once context is added." },
  { id: "glm-4-7-flash-31b", familyId: "glm-4-7", variant: "Flash 31B MoE", paramBillions: 31.2, activeParamBillions: 3.4, isMoE: true, useCase: { general: 9, code: 9, longContext: 9, math: 8 }, ollamaTag: "glm-4.7-flash:latest", hfPath: "unsloth/GLM-4.7-Flash-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 19, path: "GLM-4.7-Flash-Q4_K_M.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 22.5, path: "GLM-4.7-Flash-Q5_K_M.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 34, path: "GLM-4.7-Flash-Q8_0.gguf" }], notes: "MIT licensed, 200k context, and one of the strongest agentic-coding models that fits on a single workstation GPU." },
  { id: "nemotron-3-5-lightning-30b", familyId: "nemotron-3-5", variant: "30B-A3B hybrid", paramBillions: 31.6, activeParamBillions: 3, isMoE: true, useCase: { general: 8, code: 8, longContext: 9, math: 7 }, hfPath: "ggml-org/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-GGUF", quants: [{ name: "Q4_0", qualityBucket: "high", memoryGb: 19, path: "NVIDIA-Nemotron-3.5-Lightning-30B-A3B-Q4_0.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 34, path: "NVIDIA-Nemotron-3.5-Lightning-30B-A3B-Q8_0.gguf" }], notes: "Only about 3B parameters are active per token, so it answers at small-model speed while occupying 30B of memory." },
  { id: "deepseek-v4-flash-0731", familyId: "deepseek-v4-flash", variant: "0731 (304B-A13B MoE)", paramBillions: 304, activeParamBillions: 13, isMoE: true, useCase: { general: 9, code: 10, longContext: 10, math: 9 }, hfPath: "unsloth/DeepSeek-V4-Flash-0731-GGUF", quants: [{ name: "UD-IQ2_XXS", qualityBucket: "medium", memoryGb: 91, path: "UD-IQ2_XXS/DeepSeek-V4-Flash-0731-UD-IQ2_XXS-00001-of-00003.gguf" }, { name: "UD-Q2_K_XL", qualityBucket: "medium", memoryGb: 97, path: "UD-Q2_K_XL/DeepSeek-V4-Flash-0731-UD-Q2_K_XL-00001-of-00003.gguf" }, { name: "UD-Q4_K_XL", qualityBucket: "high", memoryGb: 155, path: "UD-Q4_K_XL/DeepSeek-V4-Flash-0731-UD-Q4_K_XL-00001-of-00005.gguf" }, { name: "UD-Q8_K_XL", qualityBucket: "near-fp16", memoryGb: 162, path: "UD-Q8_K_XL/DeepSeek-V4-Flash-0731-UD-Q8_K_XL-00001-of-00005.gguf" }], notes: "Memory figures are the measured sizes of the unsloth GGUF builds on the Hub. A 128 GB machine reaches UD-Q2_K_XL; 96 GB does not fit these files — the 96 GB number quoted around DwarfStar comes from that engine’s own asymmetric recipe, not from a stock GGUF. Because the weights are natively FP8, UD-Q8_K_XL is effectively lossless at only about 7 GB more than UD-Q4_K_XL." },
  { id: "glm-5-3-flash", familyId: "glm-5-3-flash", variant: "321B-A18B MoE", paramBillions: 321, activeParamBillions: 18, isMoE: true, useCase: { general: 9, code: 10, longContext: 10, math: 9 }, hfPath: "unsloth/GLM-5.3-Flash-GGUF", quants: [{ name: "UD-IQ1_M", qualityBucket: "low", memoryGb: 100, path: "UD-IQ1_M/GLM-5.3-Flash-UD-IQ1_M-00001-of-00003.gguf" }, { name: "UD-Q2_K_XL", qualityBucket: "medium", memoryGb: 112, path: "UD-Q2_K_XL/GLM-5.3-Flash-UD-Q2_K_XL-00001-of-00004.gguf" }, { name: "UD-Q4_K_XL", qualityBucket: "high", memoryGb: 205, path: "UD-Q4_K_XL/GLM-5.3-Flash-UD-Q4_K_XL-00001-of-00006.gguf" }], notes: "Needs llama.cpp b11279 or later. Memory figures are the summed shard sizes of the unsloth builds plus a few gigabytes of headroom: 97.6, 108.7 and 199.7 GB on disk. If you downloaded these files before October, check the architecture name: older first shards say glm5next and fail to load; unsloth's Shard_Rewrite folder has the replacement." },
  { id: "mimo-v2-6-flash-rl", familyId: "mimo-v2-6-flash", variant: "Flash-RL (309B-A15B MoE)", paramBillions: 309, activeParamBillions: 15, isMoE: true, useCase: { general: 9, code: 9, longContext: 10, math: 9 }, hfPath: "ggml-org/MiMo-V2.6-Flash-RL-GGUF", quants: [{ name: "Q2_K", qualityBucket: "medium", memoryGb: 128, path: "MiMo-V2.6-Flash-RL-Q2_K-00001-of-00002.gguf" }, { name: "MXFP4", qualityBucket: "high", memoryGb: 170, path: "MiMo-V2.6-Flash-RL-MXFP4-00001-of-00002.gguf" }], notes: "ggml-org's automatic conversion. Q2_K keeps the expert down-projections at MXFP4 and uses no imatrix; MXFP4 keeps all routed experts at their native precision. Vision and audio need the separate mmproj file." },
  { id: "muse-glimmer-1-5-30b", familyId: "muse-glimmer", variant: "1.5 30B dense", paramBillions: 29.6, isMoE: false, contextWindow: 1_048_576, useCase: { general: 8, code: 10, longContext: 9, math: 9 }, hfPath: "unsloth/Muse-Glimmer-1.5-30B-GGUF", quants: [{ name: "UD-Q2_K_XL", qualityBucket: "low", memoryGb: 14, path: "Muse-Glimmer-1.5-30B-UD-Q2_K_XL.gguf" }, { name: "UD-Q4_K_XL", qualityBucket: "high", memoryGb: 18, path: "Muse-Glimmer-1.5-30B-UD-Q4_K_XL.gguf" }, { name: "UD-Q5_K_XL", qualityBucket: "high", memoryGb: 24, path: "Muse-Glimmer-1.5-30B-UD-Q5_K_XL.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 32, path: "Muse-Glimmer-1.5-30B-Q8_0.gguf" }], notes: "Dense, so every parameter is read for every token: keep it all on the GPU. File sizes are 12.4, 15.7, 21.8 and 29.6 GB; memory figures add a modest context. For images or video add the mmproj file (1.7 GB at Q4_K_M) and a llama.cpp build from b13489. The optional DFlash-2 drafter (1.9 GB) speeds up generation on runtimes that support it." },
  { id: "inkling-2-mini", familyId: "inkling-2", variant: "Mini 26.4B-A3.4B looped MoE", paramBillions: 26.4, activeParamBillions: 3.4, isMoE: true, contextWindow: 1_048_576, useCase: { general: 8, code: 8, longContext: 9, math: 8 }, ollamaTag: "inkling-2-mini", hfPath: "ggml-org/Inkling-2-Mini-GGUF", quants: [{ name: "IQ4_NL", qualityBucket: "high", memoryGb: 19.5, path: "Inkling-2-Mini-IQ4_NL.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 30, path: "Inkling-2-Mini-Q8_0.gguf" }], notes: "Needs a llama.cpp build from November 21, 2026 or later (inkling2_loop). Files are 17.6 GB (IQ4_NL) and 27.8 GB (Q8_0); on a 24 GB card the 4-bit build leaves room for about 64K of context. ggml-org also publishes an NVFP4 file of the same size that keeps the original FP4 experts, the better pick on Blackwell GPUs. Each loop pass keeps its own cache, so long contexts cost more memory than the active parameter count suggests." },
  { id: "mistral-5-nano-95b-a7b", familyId: "mistral-5", variant: "Nano Preview 95B-A7B MoE", paramBillions: 95.2, activeParamBillions: 6.7, isMoE: true, contextWindow: 1_048_576, useCase: { general: 9, code: 9, longContext: 9, math: 9 }, hfPath: "unsloth/NemoChonk-Nano-95B-A7B-Preview-GGUF", quants: [{ name: "UD-IQ2_XXS", qualityBucket: "low", memoryGb: 29, path: "NemoChonk-Nano-95B-A7B-Preview-UD-IQ2_XXS.gguf" }, { name: "UD-Q2_K_XL", qualityBucket: "medium", memoryGb: 41, path: "NemoChonk-Nano-95B-A7B-Preview-UD-Q2_K_XL.gguf" }, { name: "UD-Q4_K_XL", qualityBucket: "high", memoryGb: 57, path: "UD-Q4_K_XL/NemoChonk-Nano-95B-A7B-Preview-UD-Q4_K_XL-00001-of-00002.gguf" }, { name: "UD-Q8_K_XL", qualityBucket: "near-fp16", memoryGb: 62, path: "UD-Q8_K_XL/NemoChonk-Nano-95B-A7B-Preview-UD-Q8_K_XL-00001-of-00002.gguf" }], notes: "Needs llama.cpp b13445 or later (nemochonk). Files are 26.8, 38.3, 53.4 and 58.0 GB. The original weights are MXFP4, so UD-Q8_K_XL is close to lossless at only about 5 GB more than UD-Q4_K_XL. On a single 24 GB card, add --n-cpu-moe (or use llama.cpp's expert cache) so the experts not in use stay in system RAM: with 64 GB of RAM the 4-bit build runs at roughly 40 tokens per second on an RTX 3090, according to community tests. The memory figures here assume everything on the GPU, which is why the picker does not offer it to a 24 GB card. Vision needs the separate mmproj file (3.4 GB)." },
  { id: "mistral-small-4-119b-a6b", familyId: "mistral-small-4", variant: "119B-A6B MoE", paramBillions: 119, activeParamBillions: 6.5, isMoE: true, useCase: { general: 9, code: 9, longContext: 9, math: 8 }, hfPath: "mistralai/Mistral-Small-4-119B-2603", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 68 }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 80 }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 125 }] },
  { id: "mistral-medium-3-5-128b", familyId: "mistral-medium-3-5", variant: "128B dense", paramBillions: 128, isMoE: false, useCase: { general: 9, code: 9, longContext: 9, math: 8 }, hfPath: "unsloth/Mistral-Medium-3.5-128B-GGUF", quants: [{ name: "Q4_K_M", qualityBucket: "high", memoryGb: 75, path: "Q4_K_M/Mistral-Medium-3.5-128B-Q4_K_M-00001-of-00003.gguf" }, { name: "Q5_K_M", qualityBucket: "high", memoryGb: 88, path: "Q5_K_M/Mistral-Medium-3.5-128B-Q5_K_M-00001-of-00003.gguf" }, { name: "Q8_0", qualityBucket: "near-fp16", memoryGb: 135, path: "Q8_0/Mistral-Medium-3.5-128B-Q8_0-00001-of-00004.gguf" }] }
];

export const catalog: CatalogModel[] = hardwareProfiles.map((profile) => {
  const family = familyMap.get(profile.familyId);
  if (!family) throw new Error(`Unknown familyId: ${profile.familyId}`);
  return {
    ...profile,
    family: family.pickerMeta.family,
    origin: family.pickerMeta.origin,
    license: family.pickerMeta.license,
    contextWindow: profile.contextWindow ?? family.pickerMeta.contextWindow,
    releaseYear: family.pickerMeta.releaseYear
  };
});

export const directoryModels: DirectoryModel[] = families.map((f) => f.directory);

export const frontierModels: FrontierModel[] = [
  {
    slug: "qwen-3-8-2-4t", name: "Qwen3.8-2.4T-A95B", author: "Alibaba (Qwen team)", origin: "China",
    license: "Custom Qwen licence — not the Apache 2.0 that covers the 27B", licenseTier: "open-weight", totalParams: "2.4T MoE (95B active)", contextWindow: "262k tokens, native multimodal",
    released: "August 2026", headline: "The largest model Alibaba has published, and the top trending release on the Hub at launch. Same generation as the Apache-licensed 27B, under a different licence.",
    hardwareReality: "Roughly 1.2 TB at 4-bit. Multi-node territory. Community GGUF conversions exist and are mostly of academic interest unless you have a cluster.",
    accessInstead: "Alibaba Cloud's API and the usual inference providers. FP8 weights are published alongside the BF16 ones if you are renting datacenter GPUs.", littleSibling: "Qwen3.8-27B — dense, Apache 2.0, multimodal, and in the picker.", url: "https://huggingface.co/Qwen/Qwen3.8-2.4T-A95B"
  },
  {
    slug: "kimi-k3", name: "Kimi K3", author: "Moonshot AI", origin: "China", license: "Moonshot Open License", licenseTier: "open-weight",
    totalParams: "2.8T MoE", contextWindow: "1M tokens, native multimodal", released: "June 2026 (weights public on the Hub)",
    headline: "A frontier-scale open-weight MoE whose sheer weight footprint makes it infrastructure rather than homelab software.",
    hardwareReality: "Even aggressive quantization requires well over a terabyte of memory. Practical self-hosting means a multi-node datacenter GPU cluster.",
    accessInstead: "Moonshot API or a third-party inference provider.", littleSibling: "Kimi K2.x family for smaller agentic workloads.", url: "https://huggingface.co/moonshotai/Kimi-K3"
  },
  {
    slug: "glm-5-3", name: "GLM-5.3", author: "Z.ai (Zhipu)", origin: "China", license: "GLM-5.3 License (MIT-style, with a security-review clause for the largest API providers)", licenseTier: "open-weight",
    totalParams: "753B MoE", contextWindow: "1M tokens", released: "September 2026", headline: "Same base model as GLM-5.2, with every gain coming from post-training. Z.ai reports the strongest open-weight coding scores to date; the benchmark table on the model card is vendor-run.",
    hardwareReality: "The smallest unsloth GGUF (UD-IQ1_S) is about 217 GB; UD-Q2_K_XL is 254 GB and UD-Q4_K_XL 467 GB. Even the 1-bit build needs a 256 GB machine, and anything worth running needs more.", accessInstead: "Z.ai API and most large inference providers (Together, Fireworks, DeepInfra, Novita, Baseten).", littleSibling: "GLM-5.3-Flash — 321B MoE with 18B active, MIT, around 109 GB at UD-Q2_K_XL. For a single 24 GB card, GLM-4.7-Flash is still the one in the picker.", url: "https://huggingface.co/zai-org/GLM-5.3"
  },
  {
    slug: "mimo-v2-6-pro", name: "MiMo-V2.6-Pro-RL", author: "Xiaomi (MiMo team)", origin: "China", license: "MIT", licenseTier: "permissive",
    totalParams: "1.02T MoE", contextWindow: "1M tokens, text, image, video and audio", released: "September 2026",
    headline: "The flagship of Xiaomi's V2.6 series, trained with one mixed reinforcement-learning run across coding, agents, vision and security. Xiaomi's own table puts it close to the closed frontier on agentic coding.",
    hardwareReality: "About a terabyte in the FP8 weights Xiaomi publishes, and still well over 500 GB at 4-bit. Community GGUF conversions exist; running one means a server, not a workstation.",
    accessInstead: "Xiaomi's MiMo API platform, or a rented multi-GPU node.", littleSibling: "MiMo-V2.6-Flash — 309B with 15B active, MIT, and in the picker for machines with 192 GB or more.", url: "https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL"
  },
  {
    slug: "llama-4-maverick", name: "Llama 4 Maverick", author: "Meta AI", origin: "United States", license: "Llama 4 Community License", licenseTier: "open-weight",
    totalParams: "400B MoE (~17B active)", contextWindow: "1M tokens", released: "2025", headline: "Meta's frontier-tier open-weight MoE: relatively light compute per token, but very heavy memory requirements.",
    hardwareReality: "Roughly hundreds of gigabytes at practical quantizations; a single consumer GPU is not enough.", accessInstead: "Hosted inference or Meta-supported API access.", littleSibling: "Llama 4 Scout is smaller but still workstation-class.", url: "https://llama.meta.com"
  },
  {
    slug: "deepseek-v4-pro", name: "DeepSeek V4 Pro", author: "DeepSeek AI", origin: "China", license: "MIT", licenseTier: "permissive",
    totalParams: "1.6T MoE (49B active)", contextWindow: "1M tokens", released: "2026", headline: "Frontier-scale DeepSeek model for code, math and agents under a permissive license.",
    hardwareReality: "The full checkpoint needs several hundred gigabytes to more than a terabyte depending on precision and runtime overhead.", accessInstead: "DeepSeek API or third-party hosting.", littleSibling: "DeepSeek V4 Flash — 304B-A13B, MIT, and in the picker for machines with 128 GB or more.", url: "https://www.deepseek.com"
  }
];
