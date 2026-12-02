import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Apple Silicon o NVIDIA per gli LLM locali nel 2026",
  description:
    "Memoria unificata, VRAM pura e i carichi di lavoro in cui ciascuna piattaforma vince. Un confronto pratico per chi sceglie l’hardware su cui eseguire modelli open weight in locale.",
  alternates: {
    canonical: "/it/blog/apple-silicon-vs-nvidia-local-llm",
    languages: {
      en: "/blog/apple-silicon-vs-nvidia-local-llm",
      it: "/it/blog/apple-silicon-vs-nvidia-local-llm"
    }
  }
};

export default function PostHardwareIt() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Hardware · 12 min · 14 maggio 2026 · Aggiornato il 2 dicembre 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">
        Apple Silicon o NVIDIA per gli LLM locali nel 2026
      </h1>

      <aside className="mt-5 rounded-md border border-brand/30 bg-brand/5 p-4 text-sm leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">In parole semplici:</strong>{" "}
        oggi due tipi di hardware fanno girare bene l’AI. I computer Mac
        con Apple Silicon e le macchine Windows o
        Linux con una scheda grafica NVIDIA. Hanno punti di forza molto
        diversi. Questo articolo ti aiuta a scegliere.
      </aside>

      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
        Una volta la domanda era facile. Se volevi eseguire un large
        language model in locale, compravi una scheda NVIDIA e accettavi il
        rumore, il calore e il balletto dei driver. Apple Silicon era una
        curiosità interessante. Tre anni dopo, la curiosità è diventata
        un’opzione seria, e la scelta tra le due piattaforme è diventata
        genuinamente interessante in un modo che prima non era.
      </p>

      <h2>Il singolo fatto che spiega gran parte della differenza</h2>
      <p>
        Su Apple Silicon CPU e GPU condividono la stessa memoria. Questo può
        lasciare alla GPU più spazio per i pesi di quanto ne offra una singola
        scheda consumer, ma anche macOS e le altre applicazioni usano quella
        memoria. Su un desktop NVIDIA il margine è dato dalla VRAM dedicata.
        Per un 70B, quattro bit teorici per parametro fanno già circa 35 GB,
        prima dei metadati di quantizzazione, della cache del contesto e del
        motore di inferenza. Due schede possono spartirsi il lavoro se il
        software lo prevede, ma le loro memorie non si sommano automaticamente.
      </p>
      <p>
        Questa singola scelta architetturale cambia l’economia. Per chi
        vuole eseguire occasionalmente modelli molto grandi, Apple Silicon
        offre più memoria utilizzabile per euro di quanto faccia NVIDIA.
        Per chi vuole eseguire modelli più piccoli al massimo dei token al
        secondo, NVIDIA vince ancora nettamente. Le due piattaforme sono
        brave in parti diverse dello stesso problema.
      </p>

      <h2>Cosa NVIDIA fa ancora meglio, e di quanto</h2>
      <p>
        Il throughput puro di inferenza su un modello che sta in VRAM è più
        veloce su NVIDIA che su Apple Silicon, spesso di un fattore due o
        tre. Una RTX 4090 che esegue un modello 7B in Q4_K_M produce circa
        120 token al secondo per un singolo utente, a volte di più con vLLM
        e continuous batching. Un Mac M3 Max, sullo stesso modello, si
        colloca tra i 50 e i 70 token al secondo. Il divario si mantiene in
        un rapporto simile su tutte le dimensioni di modello che stanno in
        entrambi i sistemi.
      </p>
      <p>
        Il serving concorrente è il caso più estremo. Le schede NVIDIA con
        vLLM scalano a decine di richieste simultanee, con PagedAttention
        che gestisce la KV cache in modo efficiente. Lo stesso carico su
        Apple Silicon serializza le richieste, perché lo stack software non
        dispone ancora di un server di produzione con batching comparabile.
        Se gestisci un assistente di coding interno per dieci ingegneri, la
        macchina NVIDIA è la risposta giusta. Se lo usi solo tu, il divario
        conta meno.
      </p>
      <p>
        L’ecosistema software favorisce ancora NVIDIA. CUDA ha alle spalle
        più anni di lavoro sui compilatori, più librerie che ne danno per
        scontata la presenza e più codice di ricerca che ci gira senza
        modifiche. Apple Silicon esegue lo stesso codice attraverso MLX (il
        framework di Apple) o attraverso il backend Metal di llama.cpp, ma
        i port arrivano con settimane o mesi di ritardo rispetto
        all’upstream per le funzionalità nuove.
      </p>

      <h2>Cosa Apple Silicon fa meglio, e perché conta</h2>
      <p>
        La prima cosa è il margine di memoria. Se guardi l’usato, controlla il
        chip esatto: il <a href="https://support.apple.com/it-it/117736">MacBook Pro con M3 Pro</a> arriva a 36 GB.
        I 64 GB erano un’opzione dell’M3 Max con GPU a 40 core, non dell’M3 Pro.
        Un Mac da 64 GB e una RTX 4090 da 24 GB permettono combinazioni diverse
        di modello e contesto. Da questo confronto non puoi ricavare né la
        velocità né il rapporto tra i prezzi.
      </p>
      <p>
        Il secondo punto è quanto consuma la macchina e quanto rumore fa. Se
        resta accesa tutto il giorno accanto alla scrivania, confronta i consumi
        alla presa e la rumorosità con il carico che ti interessa. I watt della
        sola scheda grafica, quelli di una workstation intera e quelli di un
        Mac Studio non sono la stessa misura.
      </p>
      <p>
        Il terzo punto è la portabilità. Un MacBook Pro si porta dietro tutta
        la sua memoria unificata. Se lo confronti con un portatile NVIDIA,
        verifica la VRAM e il limite di potenza della GPU mobile: lo stesso
        nome non implica le prestazioni della scheda desktop.
      </p>

      <h2>La mappa prezzo-per-capacità</h2>
      <p>
        Se ti serve un portatile, parti dalla memoria e poi guarda la
        configurazione. Lo <a href="https://www.apple.com/it/shop/buy-mac/macbook-pro">store Apple Italia</a> affianca il MacBook Pro
        14″ con M6 ai modelli M5 Pro e M5 Max. Il precedente M5 base è
        un’altra configurazione: tienila distinta se confronti il ricondizionato
        o le offerte dei rivenditori. Un M6 da 32 GB è un punto di partenza da verificare per i modelli quantizzati più piccoli. Per
        modelli più pesanti o contesti più lunghi, confronta un M5 Pro da
        48 GB, la variante da 64 GB con GPU a 20 core oppure un M5 Max che
        arriva a 128 GB nella versione con GPU a 40 core
        (<a href="https://www.apple.com/it/macbook-pro/liquid-retina-xdr-display/specs/">specifiche Apple</a>). Sulla scrivania,
        <a href="https://www.apple.com/it/mac-studio/specs/">Mac Studio</a> arriva a 128 GB con M5 Max e a 512 GB con
        M5 Ultra nelle configurazioni di memoria più alte. Sono esempi di
        capacità, non garanzie di velocità per un modello specifico. Per il
        prezzo, verifica nello store la configurazione esatta.
      </p>
      <p>
        Sul versante NVIDIA, una RTX 4060 Ti da 16 GB può eseguire molti
        modelli quantizzati da 7B e 8B. La RTX 4090 ha 24 GB di VRAM e la
        RTX 5090 da 32 GB <a href="https://www.nvidia.com/en-eu/geforce/news/rtx-5090-5080-out-now/">è in vendita dal 30 gennaio 2025</a>. Quegli
        8 GB in più possono lasciare più spazio al contesto dello stesso
        modello oppure a pesi meno compressi. Per modelli più grandi, valuta
        una scheda da workstation o una configurazione multi-GPU già testata.
        La VRAM nominale non coincide con la dimensione massima del file
        che puoi caricare.
      </p>

      <h2>I carichi di lavoro che decidono la questione</h2>
      <p>
        <strong>Chat e assistente di coding per un solo utente.</strong>{" "}
        Funzionano entrambe le piattaforme. Scegli quella le cui altre
        qualità si adattano alla tua vita: silenzio, portabilità e margine
        per i modelli grandi per Apple Silicon; velocità pura e maturità
        dell’ecosistema per NVIDIA.
      </p>
      <p>
        <strong>RAG pesante e lavoro su documenti a contesto lungo.</strong>{" "}
        Più memoria disponibile può dare spazio alla KV cache, che conserva
        informazioni sui token precedenti. Prova con la lunghezza di contesto,
        la precisione della cache e il numero di richieste simultanee che
        prevedi davvero. Un modello che si carica con contesto breve può
        esaurire la memoria con documenti più lunghi o più richieste insieme.
      </p>
      <p>
        <strong>Serving multi-utente.</strong> NVIDIA, quasi sempre. vLLM è
        la risposta di produzione, ed è un progetto CUDA-first. Apple
        Silicon serve più utenti in serie attraverso llama.cpp, il che va
        bene per due o tre persone ma non per i team.
      </p>
      <p>
        <strong>Fine-tuning.</strong> Perlopiù NVIDIA. L’ecosistema di
        training è maturo su CUDA, meno su MLX. Apple Silicon può fare
        fine-tuning LoRA di modelli più piccoli, ma le librerie sono meno
        complete e il throughput è più basso. Per il fine-tuning di livello
        ricerca, NVIDIA vince chiaramente.
      </p>
      <p>
        <strong>Scenari edge e a batteria.</strong> Apple Silicon per
        costruzione. Un MacBook Pro M3 può eseguire un modello 8B a
        batteria per un paio d’ore di uso attivo. Nessun portatile NVIDIA
        compete su questo asse senza alimentazione esterna.
      </p>

      <h2>Gemma 4: i pesi sono solo la prima voce di memoria</h2>
      <p>
        La <a href="https://gemma.ai/models/gemma-4/">documentazione di Google su Gemma 4</a> indica E2B ed E4B
        con contesto da 128K, e 12B, 26B A4B e 31B con contesto da 256K. Nel
        26B A4B, i circa 4 miliardi di parametri attivi per token indicano il
        lavoro di calcolo: non significano che basti la memoria per un 4B,
        perché anche i pesi degli altri esperti devono essere disponibili.
      </p>
      <p>
        A 4 bit (Q4_0), Google stima circa 14,4 GB per caricare i pesi del
        26B A4B e 17,5 GB per quelli del 31B. Sono esclusi la KV cache e il
        motore di inferenza.
        Una GPU da 24 GB o un Mac da 32 GB possono farne girare uno con
        un contesto moderato; il limite dichiarato di 256K non garantisce di
        poterlo sfruttare per intero. Cerca una versione compatibile con il
        tuo motore di inferenza e parti dalla lunghezza dei documenti che
        usi davvero. Il <Link href="/it/picker">selettore di RunLocal</Link>
        è un punto di partenza per il confronto.
      </p>

      <h2>Un’altra opzione: AMD</h2>
      <p>
        C’è anche AMD: una Radeon RX 7900 XTX ha 24 GB di VRAM. Prima di
        comprare, verifica che siano supportati insieme scheda, sistema operativo,
        motore di inferenza e formato del modello. Il fatto che la scheda
        funzioni con un backend non garantisce che funzioni con un altro.
      </p>

      <h2>Da dove partire</h2>
      <p>
        Se compri per uso personale, scegli prima il modello e il contesto
        che ti servono. Se entrano con margine in una singola scheda NVIDIA e
        i tuoi strumenti usano già CUDA, quello è il punto di partenza più
        semplice. Se ti serve un portatile o più memoria di quanta ne offra
        una singola scheda consumer, confronta i Mac con la capacità adatta.
        Se hai già una macchina utilizzabile, prova i tuoi prompt reali
        prima di pagare per più memoria.
      </p>
    </article>
  );
}
