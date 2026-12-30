export type PostMeta = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  readingTime: string;
  tags: string[];
};

export const posts: PostMeta[] = [
  {
    slug: "december-2026-models-for-a-24-gb-card",
    title: "Muse Glimmer, Inkling, Velvet2 and Mistral 5 Nano: what fits a 24 GB card",
    subtitle:
      "Muse Glimmer 1.5, Inkling 2 Mini and the Italian Velvet2 all arrived in the last few weeks and all aim at single-GPU machines. Mistral 5 Nano is far bigger than its name, yet runs on one card with enough system RAM. What each one needs, and what runs it today.",
    date: "2026-12-30",
    readingTime: "8 min",
    tags: ["Models", "Hardware", "Analysis"]
  },
  {
    slug: "qwen4-35b-weights-that-stay-on-disk",
    title: "Qwen4-35B-A3B leaves a third of its weights on the disk",
    subtitle:
      "The first open model of the Qwen4 series ships a 20-billion-parameter n-gram table that llama.cpp reads from storage instead of memory. That makes the download much bigger than the memory you need, and it changes how to size the hardware.",
    date: "2026-12-07",
    readingTime: "7 min",
    tags: ["Qwen", "Hardware", "Analysis"]
  },
  {
    slug: "amazon-ergo-cost-benchmarks-hardware",
    title: "Amazon Ergo: what it costs, how it benchmarks, and why it won’t run on your PC",
    subtitle:
      "Amazon’s new open-weight model activates 55 billion parameters per token, but the smallest official download is 626 GB. Trying it on Bedrock can cost a few cents. Those are two very different ways to use the same model.",
    date: "2026-12-02",
    readingTime: "6 min",
    tags: ["Amazon", "Hardware", "Analysis"]
  },
  {
    slug: "deepseek-v4-1-flash-the-lab-quant",
    title: "The most downloaded DeepSeek V4.1 Flash was made by a university lab",
    subtitle:
      "Four weeks after release, the copy of DeepSeek V4.1 Flash that people actually download is a quantization from IST Austria, not DeepSeek's weights or unsloth's. Why that happened, what the files really need, and a correction to our own catalogue.",
    date: "2026-11-23",
    readingTime: "8 min",
    tags: ["DeepSeek", "Quantization", "Analysis"]
  },
  {
    slug: "bonsai-2-27b-in-six-gigabytes",
    title: "Bonsai 2 fits a 27B in six gigabytes, on Prism ML's terms",
    subtitle:
      "The most downloaded model on the Hub this month is a ternary rebuild of Qwen3.8-27B that fits a laptop. The numbers hold up better than the last round, and the catch is the runtime.",
    date: "2026-09-29",
    readingTime: "8 min",
    tags: ["Quantization", "Qwen", "Tools"]
  },
  {
    slug: "glm-5-3-two-models-one-name",
    title: "GLM-5.3 is two different models sharing a version number",
    subtitle:
      "Z.ai shipped a 753B post-trained GLM-5.2 under a new licence and a 321B model built from scratch under MIT, and gave them the same name. The smaller one is the one to watch, once llama.cpp catches up.",
    date: "2026-09-29",
    readingTime: "7 min",
    tags: ["GLM", "Licensing", "Analysis"]
  },
  {
    slug: "dwarfstar-ds4-one-model-inference-engine",
    title: "DwarfStar, and the case for an engine that runs one model",
    subtitle:
      "The author of Redis wrote an inference engine in C that runs essentially a single model, and it does things the general-purpose runtimes cannot. What ds4 gets right, and what it costs in hardware.",
    date: "2026-08-27",
    readingTime: "10 min",
    tags: ["Tools", "Inference", "Quantization"]
  },
  {
    slug: "qwen-3-8-27b-the-release-that-landed",
    title: "Qwen 3.8 27B is the release that actually landed",
    subtitle:
      "Alibaba published two models in the same generation this month. One has four million downloads, the other twenty-seven thousand. The difference is not capability.",
    date: "2026-08-21",
    readingTime: "9 min",
    tags: ["Qwen", "Licensing", "Analysis"]
  },
  {
    slug: "ornith-1-0-35b-question",
    title: "3.5 million downloads, almost no footprint: the Ornith-1.0-35B question",
    subtitle:
      "A 35B MIT-licensed model from an account we'd never heard of just outran everything else on Hugging Face's trending list except the evergreen giants. Here is what we checked, what we couldn't verify, and why it isn't in the directory.",
    date: "2026-08-20",
    readingTime: "8 min",
    tags: ["Verification", "Directory", "Trending"]
  },
  {
    slug: "deepseek-v4-flash-0731-checkpoint-refresh",
    title: "DeepSeek V4 Flash-0731, and the case for dated checkpoints",
    subtitle:
      "A quiet mid-cycle refresh went straight to the top of our weekly trending list. What a dated checkpoint tag means if you already run the model it's replacing.",
    date: "2026-08-06",
    readingTime: "8 min",
    tags: ["DeepSeek", "Trending", "Analysis"]
  },
  {
    slug: "kimi-k3-what-open-means-now",
    title: "Kimi K3 changes the definition of 'open'",
    subtitle:
      "A 2.8-trillion-parameter model with public weights that almost nobody can run. What the largest open weight ever released actually means for people who run AI locally.",
    date: "2026-07-18",
    readingTime: "9 min",
    tags: ["Frontier", "Kimi K3", "Analysis"]
  },
  {
    slug: "gguf-quantization-explained",
    title: "Choosing a GGUF quantization without lying to yourself",
    subtitle:
      "Q4, Q5, Q8 and the rest of the GGUF zoo, with a practical decision rule that holds up across hardware classes.",
    date: "2026-05-15",
    readingTime: "10 min",
    tags: ["Quantization", "llama.cpp", "Guide"]
  },
  {
    slug: "apple-silicon-vs-nvidia-local-llm",
    title: "Apple Silicon or NVIDIA for local LLMs in 2026",
    subtitle:
      "Unified memory, raw VRAM, and the workloads where each wins. A practical comparison that goes beyond benchmark snippets.",
    date: "2026-05-14",
    readingTime: "12 min",
    tags: ["Hardware", "Comparison", "Apple Silicon"]
  },
  {
    slug: "opensuse-for-ai-workloads",
    title: "Why openSUSE is a serious option for running AI locally",
    subtitle:
      "Rolling releases, immutable variants, and an honest line between community Linux and paid enterprise. A practical look at when openSUSE earns its place in an AI stack.",
    date: "2026-05-13",
    readingTime: "9 min",
    tags: ["openSUSE", "Linux", "Infrastructure"]
  },
  {
    slug: "open-weights-state-of-play-2026",
    title: "The state of open weights in May 2026",
    subtitle:
      "Five frontier-class releases in the last thirty days, three of them from Chinese labs. A short tour of where the field actually is.",
    date: "2026-05-12",
    readingTime: "9 min",
    tags: ["Models", "Ecosystem", "Analysis"]
  },
  {
    slug: "ollama-vs-llama-cpp-vs-vllm",
    title: "Which local inference engine should you actually use",
    subtitle:
      "Ollama, llama.cpp, LM Studio and vLLM solve different problems. A practical map of when to reach for which, and why it matters more than benchmark numbers.",
    date: "2026-05-05",
    readingTime: "11 min",
    tags: ["Tools", "Inference", "Guide"]
  }
];
