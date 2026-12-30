import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Muse Glimmer, Inkling, Velvet2 e Mistral 5 Nano: cosa entra in una scheda da 24 GB",
  description:
    "Muse Glimmer 1.5, Inkling 2 Mini e l’italiano Velvet2 sono usciti nelle ultime settimane e puntano tutti alle macchine con una sola GPU. Mistral 5 Nano è molto più grosso di quanto dica il nome, eppure gira su una sola scheda se c’è abbastanza RAM. Cosa chiede ciascuno e con cosa gira oggi.",
  alternates: {
    canonical: "/it/blog/december-2026-models-for-a-24-gb-card",
    languages: {
      en: "/blog/december-2026-models-for-a-24-gb-card",
      it: "/it/blog/december-2026-models-for-a-24-gb-card"
    }
  }
};

export default function PostDecember24GBIt() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Hardware · 8 min · 30 dicembre 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">
        Muse Glimmer, Inkling, Velvet2 e Mistral 5 Nano: cosa entra in una scheda da 24 GB
      </h1>

      <aside className="mt-5 rounded-md border border-brand/30 bg-brand/5 p-4 text-sm leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">In parole semplici:</strong>{" "}
        se avete una scheda grafica con 24 GB di memoria, il modello nuovo
        più forte che ci potete far girare oggi è Muse Glimmer 1.5 di Meta,
        che nella versione a 4 bit occupa circa 18 GB. Inkling 2 Mini va
        peggio ma è molto più veloce. Velvet2, dell&apos;italiana Almawave,
        è piccolo e se la cava bene con le lingue europee, però con i
        programmi che si usano di solito ancora non parte. Mistral 5 Nano è molto
        più grosso di quanto dica il nome, ma essendo un mixture-of-experts
        gira a buona velocità su una scheda da 24 GB, se il computer ha
        anche 64 GB di RAM.
      </aside>

      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
        Questa settimana su r/LocalLLM è girato un grafico del Local LLM
        Leaderboard. Mette in relazione il punteggio di ogni build locale su
        113 compiti di programmazione agentica presi da DeepSWE con la
        memoria minima che serve per farla girare, in scala logaritmica, e
        l&apos;angolo in alto a sinistra, quello alla portata di una sola
        scheda da 24 GB, in un mese si è riempito. Di{" "}
        <Link href="/it/blog/qwen4-35b-weights-that-stay-on-disk">Qwen4-35B-A3B</Link>{" "}
        abbiamo già scritto il 7 dicembre, quindi qui si parla degli altri,
        più un modello italiano che nel grafico non compare proprio. Prima
        dei numeri un avvertimento: quella classifica misura codice e agenti
        e nient&apos;altro, e su compiti diversi l&apos;ordine potrebbe
        cambiare parecchio.
      </p>

      <h2>Muse Glimmer 1.5, il più forte, con una lacuna curiosa</h2>
      <p>
        Meta Superintelligence Labs ha pubblicato Muse Glimmer 1.5 il 18
        dicembre con licenza Apache 2.0. Come modello è lo stesso denso da 30
        miliardi di parametri della versione 1.0 (29,6 miliardi, encoder
        visivo compreso), e a cambiare è stato l&apos;addestramento fatto
        sopra. Il contesto è passato da 131 mila token a poco più di un
        milione, e adesso oltre alle immagini legge anche i video. Su
        DeepSWE Meta dichiara 74,1 contro il 63,0 di Qwen4-35B-A3B, e
        Artificial Analysis gli assegna 34 sul suo Intelligence Index, il
        punteggio più alto che abbia misurato per un modello aperto sotto i
        40 miliardi di parametri. Nel grafico di Reddit le build a 4 bit
        stanno intorno a 70 con una ventina di GB, e la Q8_0 arriva vicino a
        78, davanti a tutto quello che sta sotto i 32 GB.
      </p>
      <p>
        La stessa valutazione di Artificial Analysis contiene un dettaglio
        che conviene conoscere prima di usarlo per qualsiasi cosa. Nel test
        sulle conoscenze, Glimmer 1.5 si rifiuta di rispondere al 51 per
        cento delle domande (la 1.0 lo faceva nel 5 per cento dei casi), e
        di conseguenza il tasso di allucinazioni scende dall&apos;84 al 34
        per cento. Per un agente che modifica codice e chiama strumenti va
        benissimo, perché un rifiuto costa meno di una funzione inventata,
        mentre se cercavate un modello locale a cui chiedere di storia o di
        chimica è un limite da mettere in conto.
      </p>
      <p>
        Le GGUF le pubblica unsloth. Il file UD-Q4_K_XL pesa 15,7 GB, la
        UD-Q5_K_XL 21,8 GB e la Q8_0 29,6 GB. Essendo denso, il modello
        legge tutti i pesi a ogni token e quindi vuole stare per intero
        sulla GPU: su una scheda da 24 GB la scelta naturale è la build a 4
        bit, che lascia ancora spazio per il contesto o per il proiettore
        visivo da 1,7 GB, se vi servono le immagini. Il testo gira con il
        llama.cpp standard, perché l&apos;architettura è quella che usava
        già la 1.0; per immagini e video serve la build b13489 o successiva.
        Meta distribuisce anche dei piccoli modelli DFlash-2 per la
        decodifica speculativa (quello a 4 bit pesa 1,9 GB), che accelerano
        la generazione sui runtime che li supportano.
      </p>

      <h2>Inkling 2 Mini, veloce ma parecchio indietro sul codice</h2>
      <p>
        Thinking Machines Lab ha rilasciato Inkling 2 Mini il 20 novembre,
        anche questo con Apache 2.0 e in più una policy d&apos;uso. Fra
        questi è quello con il progetto più insolito. È un mixture-of-experts
        da 26,4 miliardi di parametri e 24 strati, solo che i 12 strati
        centrali vengono eseguiti tre volte per ogni token, e così ogni token
        attraversa 48 passaggi. Un passaggio singolo attiva 3,4 miliardi di
        parametri, con i tre giri si arriva a circa 5,4 miliardi effettivi,
        che restano comunque abbastanza pochi da renderlo veloce sia su un
        Mac sia su una scheda grafica.
      </p>
      <p>
        llama.cpp lo supporta dal 21 novembre con il nome{" "}
        <code>inkling2_loop</code>, e i file li pubblica ggml-org: 17,6 GB in
        IQ4_NL (oppure NVFP4, che conserva gli esperti originali in FP4 ed è
        più adatta alle GPU Blackwell) e 27,8 GB in Q8_0. Su una scheda da 24
        GB la build a 4 bit lascia spazio per circa 64 mila token di
        contesto; ogni giro del loop tiene una cache tutta sua, quindi i
        contesti lunghi costano più di quanto farebbe pensare il numero di
        parametri attivi. Con Ollama basta <code>ollama run inkling-2-mini</code>.
      </p>
      <p>
        La tabella di Thinking Machines lo mette alla pari con Qwen3.8-27B
        su SWE-bench Verified, con un 79,2 per cento ottenuto con il loro
        harness. Il grafico di Reddit racconta un&apos;altra storia, perché
        lì le sue build stanno fra 30 e 41 punti circa, molto sotto Glimmer.
        I due numeri misurano cose diverse con strumenti diversi, e noi non
        abbiamo provato né l&apos;uno né l&apos;altro, ma la distanza è tale
        che per lunghe sessioni di programmazione non sceglieremmo Inkling.
        Ha senso se conta la velocità, oppure su macchine da 16 a 24 GB dove
        un denso da 30 miliardi ci sta a fatica.
      </p>

      <h2>Mistral 5 Nano, metà sulla scheda e metà in RAM</h2>
      <p>
        Mistral ha pubblicato Mistral 5 Nano e Mistral 5 Flash il 17
        dicembre, tutti e due come anteprima e tutti e due preaddestrati
        insieme al team Nemotron di NVIDIA, ed è per questo che nei
        repository si chiamano NemoChonk. Nano è un mixture-of-experts da
        95,2 miliardi di parametri, con circa 6,7 miliardi attivi per token,
        un milione di token di contesto e input di immagini. Artificial
        Analysis gli dà 36, due punti sopra Glimmer. Flash invece è un
        modello da 422 miliardi pensato per i server.
      </p>
      <p>
        Nonostante il nome, Nano per intero in una scheda da 24 GB non ci
        sta. Mistral indica il suo checkpoint MXFP4, circa 63 GB, per una
        H100 o una H200. La GGUF più piccola di unsloth, la UD-IQ2_XXS, pesa
        già 26,8 GB; la UD-Q4_K_XL arriva a 53,4 GB, e nel grafico di Reddit
        le sue build stanno fra 56 e 90 GB circa, perché lì si conta la
        memoria per tutto il modello. Essendo un mixture-of-experts, però,
        per ogni token usa solo una piccola parte di quei pesi, e il resto
        può aspettare nella RAM di sistema, cosa che cambia il quadro più di
        quanto facciano pensare le dimensioni dei file. In una prova
        pubblicata su r/LocalLLaMA il 29 dicembre, il team di Atomic Chat ha
        fatto girare la build MXFP4 da 53,4 GB su una RTX 3090 con 64 GB di
        RAM: 39 token al secondo con il llama.cpp standard (build b13747,
        cache degli esperti spenta), 60 con il motore Strata e 78 con il
        loro, che sposta gli esperti sulla GPU mentre il modello scrive.
        Sono gli sviluppatori di quel motore, il prompt era di 4 mila token
        e la decodifica speculativa era spenta, quindi il numero più alto va
        preso come caso migliore; quello di llama.cpp invece lo può
        riprodurre chiunque, ed è già una velocità di lettura comoda.
      </p>
      <p>
        Quello che serve, insomma, è una scheda da 24 GB più 64 GB di RAM
        di sistema, e un po&apos; di pazienza con la configurazione:{" "}
        <code>--n-cpu-moe</code> oppure la cache degli esperti di llama.cpp,
        che di default è spenta. Dove lo scarico in RAM pesa ancora è
        l&apos;elaborazione del prompt, e nelle sessioni lunghe da agente il
        tempo prima del primo token cresce. Un articolo uscito su arXiv il
        29 dicembre si spinge oltre e fa stare tutto il modello su una RTX
        5090 da 32 GB, con un motore scritto apposta.
      </p>
      <p>
        Anche la licenza è diversa da quella degli altri. La Mistral 5
        Ecosystem Open-Weight License è una MIT modificata, gratuita per la
        maggior parte degli usi, ma le aziende con più di un miliardo di
        dollari di fatturato annuo e chi offre il modello come API devono
        fare un accordo a parte. llama.cpp lo supporta dalla build b13445,
        Ollama dalla 0.40.25. Il nostro picker per ora calcola la memoria
        guardando solo la GPU, e quindi a chi ha una scheda da 24 GB non lo
        propone; la nota nel catalogo spiega la strada della RAM, e
        insegnare al picker a tenere conto degli esperti scaricati è fra le
        cose da fare.
      </p>

      <h2>Velvet2, il modello italiano che per ora vuole un server</h2>
      <p>
        Almawave Labs ha pubblicato Velvet2-12B-A2.7B il 22 dicembre, con
        licenza Apache 2.0. È un mixture-of-experts da 12,6 miliardi di
        parametri, 30 strati e 64 esperti per strato, di cui 8 lavorano su
        ogni token, per circa 2,7 miliardi attivi. È stato addestrato da zero
        su circa 7.000 miliardi di token sul Leonardo, il supercomputer
        ospitato dal CINECA a Bologna, e copre tutte le 24 lingue ufficiali
        dell&apos;Unione europea, con 131 mila token di contesto, una
        modalità di ragionamento che si può spegnere e la predizione di più
        token alla volta per generare più in fretta. Almawave dice che
        ragiona direttamente in italiano, spagnolo, francese, tedesco e
        portoghese senza passare dall&apos;inglese, e nelle sue tabelle,
        fatte dall&apos;azienda contro altri modelli aperti europei e
        internazionali, risulta davanti a tutti sulla comprensione del testo
        (77,8 su SQuAD).
      </p>
      <p>
        Il problema, per chi lo vuole usare in locale, è pratico. I pesi ci
        sono solo in BF16, 25,3 GB, che da soli superano la memoria di una
        scheda da 24 GB. L&apos;architettura, <code>velvet_moe</code>, ha
        bisogno di codice custom in transformers oppure del plugin per vLLM
        che Almawave mette nel repository; llama.cpp non la conosce, quindi
        niente GGUF, niente Ollama e niente LM Studio. In più il repository
        chiede di accettare le condizioni prima del download, con
        approvazione automatica. Con 2,7 miliardi di parametri attivi
        dovrebbe essere velocissimo quando usciranno le build a 4 bit, che
        dovrebbero stare ben sotto i 10 GB. Per adesso è un modello per chi
        ha già vLLM su un server.
      </p>

      <h2>Cosa abbiamo cambiato nel catalogo</h2>
      <p>
        Muse Glimmer 1.5, Inkling 2 Mini e Mistral 5 Nano adesso sono nel{" "}
        <Link href="/it/picker">picker</Link>, con i file elencati sopra e
        con stime di memoria che aggiungono un po&apos; di contesto alla
        dimensione di ogni file. Velvet2 è nella{" "}
        <Link href="/it/models">directory</Link> con una nota su quello che
        manca, e passerà nel picker quando comparirà una GGUF. Per una sola
        scheda da 24 GB, oggi metteremmo in testa Muse Glimmer 1.5 in
        UD-Q4_K_XL per codice e agenti, poi{" "}
        <Link href="/it/blog/qwen-3-8-27b-the-release-that-landed">Qwen3.8-27B</Link>{" "}
        se vi serve un modello che sappia più cose in generale, e Inkling 2
        Mini quando la velocità conta più degli ultimi punti di classifica.
        Se la macchina ha anche 64 GB di RAM, vale la pena provare accanto a
        Glimmer Mistral 5 Nano con gli esperti scaricati, che sui compiti
        più difficili potrebbe anche fare meglio, anche se un confronto alla
        pari ancora non l&apos;ha pubblicato nessuno. Per i contesti lunghissimi resta Qwen4-35B-A3B, a patto di avere un
        SSD veloce per la sua tabella.
      </p>
    </article>
  );
}
