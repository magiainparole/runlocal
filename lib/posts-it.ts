import type { PostMeta } from "./posts";

// Italian counterparts of lib/posts.ts. Same slugs, same dates/readingTime/tags
// as the English source — only title and subtitle are localized, matching the
// metadata already set in each app/it/blog/<slug>/page.tsx.
export const postsIt: PostMeta[] = [
  {
    slug: "december-2026-models-for-a-24-gb-card",
    title: "Muse Glimmer, Inkling, Velvet2 e Mistral 5 Nano: cosa entra in una scheda da 24 GB",
    subtitle:
      "Muse Glimmer 1.5, Inkling 2 Mini e l’italiano Velvet2 sono usciti nelle ultime settimane e puntano tutti alle macchine con una sola GPU. Mistral 5 Nano è molto più grosso di quanto dica il nome, eppure gira su una sola scheda se c’è abbastanza RAM. Cosa chiede ciascuno e con cosa gira oggi.",
    date: "2026-12-30",
    readingTime: "8 min",
    tags: ["Modelli", "Hardware", "Analisi"]
  },
  {
    slug: "qwen4-35b-weights-that-stay-on-disk",
    title: "Qwen4-35B-A3B lascia un terzo dei suoi pesi sul disco",
    subtitle:
      "Il primo modello aperto della serie Qwen4 si porta dietro una tabella di n-grammi da 20 miliardi di parametri che llama.cpp legge dal disco invece di caricarla in memoria. Il download pesa molto più della memoria che serve, e cambia il modo di scegliere l’hardware.",
    date: "2026-12-07",
    readingTime: "7 min",
    tags: ["Qwen", "Hardware", "Analisi"]
  },
  {
    slug: "amazon-ergo-cost-benchmarks-hardware",
    title: "Amazon Ergo: quanto costa, come va nei benchmark e perché non gira sul tuo PC",
    subtitle:
      "Il nuovo modello a pesi aperti di Amazon attiva 55 miliardi di parametri per token, ma il download più piccolo pesa 626 GB. Su Bedrock, invece, una prova può costare pochi centesimi. Sono due modi molto diversi di usare lo stesso modello.",
    date: "2026-12-02",
    readingTime: "6 min",
    tags: ["Amazon", "Hardware", "Analisi"]
  },
  {
    slug: "deepseek-v4-1-flash-the-lab-quant",
    title: "Il DeepSeek V4.1 Flash più scaricato l’ha fatto un laboratorio universitario",
    subtitle:
      "A quattro settimane dall’uscita, la copia di DeepSeek V4.1 Flash che la gente scarica davvero è una quantizzazione dell’IST Austria, non i pesi di DeepSeek né la conversione di unsloth. Perché è successo, cosa chiedono davvero i file, e una correzione al nostro catalogo.",
    date: "2026-11-23",
    readingTime: "8 min",
    tags: ["DeepSeek", "Quantizzazione", "Analisi"]
  },
  {
    slug: "bonsai-2-27b-in-six-gigabytes",
    title: "Bonsai 2 fa stare un 27B in sei gigabyte, alle condizioni di Prism ML",
    subtitle:
      "Il modello più scaricato del mese su Hugging Face è una ricostruzione ternaria di Qwen3.8-27B che entra in un portatile. I numeri reggono meglio del giro precedente, il problema è il runtime.",
    date: "2026-09-29",
    readingTime: "8 min",
    tags: ["Quantizzazione", "Qwen", "Strumenti"]
  },
  {
    slug: "glm-5-3-two-models-one-name",
    title: "GLM-5.3 sono due modelli diversi con lo stesso numero di versione",
    subtitle:
      "Z.ai ha pubblicato un GLM-5.2 da 753B riaddestrato, con una licenza nuova, e un modello da 321B costruito da zero sotto MIT, e li ha chiamati allo stesso modo. Quello da tenere d’occhio è il più piccolo, appena llama.cpp lo supporterà.",
    date: "2026-09-29",
    readingTime: "7 min",
    tags: ["GLM", "Licenze", "Analisi"]
  },
  {
    slug: "dwarfstar-ds4-one-model-inference-engine",
    title: "DwarfStar, e la tesi di un motore che esegue un modello solo",
    subtitle:
      "L’autore di Redis ha scritto in C un motore di inferenza che esegue sostanzialmente un modello solo, e fa cose che i runtime generalisti non fanno. Cosa azzecca ds4, e quanto costa in hardware.",
    date: "2026-08-27",
    readingTime: "10 min",
    tags: ["Strumenti", "Inferenza", "Quantizzazione"]
  },
  {
    slug: "qwen-3-8-27b-the-release-that-landed",
    title: "Qwen 3.8 27B è il rilascio che è davvero atterrato",
    subtitle:
      "Alibaba ha pubblicato due modelli della stessa generazione questo mese. Uno ha quattro milioni di download, l’altro ventisettemila. La differenza non è la capacità.",
    date: "2026-08-21",
    readingTime: "9 min",
    tags: ["Qwen", "Licenze", "Analisi"]
  },
  {
    slug: "ornith-1-0-35b-question",
    title: "3,5 milioni di download, quasi nessuna traccia: la domanda su Ornith-1.0-35B",
    subtitle:
      "Un modello da 35B con licenza MIT, di un account che non conoscevamo, ha appena superato in download quasi tutto il resto della lista trending di Hugging Face, tranne i giganti evergreen. Cosa abbiamo controllato, cosa non siamo riusciti a verificare, e perché non è ancora nella directory.",
    date: "2026-08-20",
    readingTime: "8 min",
    tags: ["Verifica", "Directory", "Trending"]
  },
  {
    slug: "deepseek-v4-flash-0731-checkpoint-refresh",
    title: "DeepSeek V4 Flash-0731, e il caso dei checkpoint datati",
    subtitle:
      "Un aggiornamento silenzioso a metà ciclo è andato dritto in cima alla nostra lista trending settimanale. Cosa significa un checkpoint datato se già usi il modello che sostituisce.",
    date: "2026-08-06",
    readingTime: "8 min",
    tags: ["DeepSeek", "Trending", "Analisi"]
  },
  {
    slug: "kimi-k3-what-open-means-now",
    title: "Kimi K3 cambia la definizione di “open”",
    subtitle:
      "Un modello da 2.800 miliardi di parametri con pesi pubblici che quasi nessuno può eseguire. Cosa significa davvero il più grande open weight mai rilasciato per chi fa girare l'AI in locale.",
    date: "2026-07-18",
    readingTime: "9 min",
    tags: ["Frontier", "Kimi K3", "Analisi"]
  },
  {
    slug: "gguf-quantization-explained",
    title: "Scegliere una quantizzazione GGUF senza raccontarsela",
    subtitle:
      "Q4, Q5, Q8 e il resto dello zoo GGUF, con una regola di decisione pratica che regge su tutte le classi di hardware.",
    date: "2026-05-15",
    readingTime: "10 min",
    tags: ["Quantizzazione", "llama.cpp", "Guida"]
  },
  {
    slug: "apple-silicon-vs-nvidia-local-llm",
    title: "Apple Silicon o NVIDIA per gli LLM locali nel 2026",
    subtitle:
      "Memoria unificata, VRAM pura e i carichi di lavoro in cui vince ciascuna piattaforma. Un confronto pratico che va oltre gli spezzoni di benchmark.",
    date: "2026-05-14",
    readingTime: "12 min",
    tags: ["Hardware", "Confronto", "Apple Silicon"]
  },
  {
    slug: "opensuse-for-ai-workloads",
    title: "Perché openSUSE è un'opzione seria per eseguire l'AI in locale",
    subtitle:
      "Rolling release, varianti immutabili e una linea onesta tra Linux comunitario ed enterprise a pagamento. Uno sguardo pratico a quando openSUSE si guadagna un posto nello stack AI.",
    date: "2026-05-13",
    readingTime: "9 min",
    tags: ["openSUSE", "Linux", "Infrastruttura"]
  },
  {
    slug: "open-weights-state-of-play-2026",
    title: "Lo stato dei pesi aperti a maggio 2026",
    subtitle:
      "Cinque rilasci di classe frontier negli ultimi trenta giorni, tre dei quali da laboratori cinesi. Un breve giro d'orizzonte su dove si trova davvero il campo.",
    date: "2026-05-12",
    readingTime: "9 min",
    tags: ["Modelli", "Ecosistema", "Analisi"]
  },
  {
    slug: "ollama-vs-llama-cpp-vs-vllm",
    title: "Quale motore di inferenza locale dovresti usare davvero",
    subtitle:
      "Ollama, llama.cpp, LM Studio e vLLM risolvono problemi diversi. Una mappa pratica di quando usare cosa, e perché conta più dei numeri dei benchmark.",
    date: "2026-05-05",
    readingTime: "11 min",
    tags: ["Strumenti", "Inferenza", "Guida"]
  }
];
