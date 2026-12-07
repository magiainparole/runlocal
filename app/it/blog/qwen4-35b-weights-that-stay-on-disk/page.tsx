import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Qwen4-35B-A3B lascia un terzo dei suoi pesi sul disco",
  description:
    "Il primo modello aperto della serie Qwen4 si porta dietro una tabella di n-grammi da 20 miliardi di parametri che llama.cpp legge dal disco invece di caricarla in memoria. Il download pesa molto più della memoria che serve, e cambia il modo di scegliere l’hardware.",
  alternates: {
    canonical: "/it/blog/qwen4-35b-weights-that-stay-on-disk",
    languages: {
      en: "/blog/qwen4-35b-weights-that-stay-on-disk",
      it: "/it/blog/qwen4-35b-weights-that-stay-on-disk"
    }
  }
};

export default function PostQwen4It() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Hardware · 7 min · 7 dicembre 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">
        Qwen4-35B-A3B lascia un terzo dei suoi pesi sul disco
      </h1>

      <aside className="mt-5 rounded-md border border-brand/30 bg-brand/5 p-4 text-sm leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">In parole semplici:</strong>{" "}
        il 4 dicembre il team Qwen di Alibaba ha pubblicato il primo modello
        aperto della serie Qwen4. Una parte del modello è una grossa
        tabella che il programma va a leggere sul disco un pezzetto alla
        volta, senza caricarla tutta in memoria. Così i file da scaricare
        pesano più della memoria che serve davvero: la versione a 4 bit
        sono 36 GB di download ma in memoria ne chiede circa 25. Gira su un
        Mac da 32 GB o su una scheda video da 24 GB aiutata dalla RAM di
        sistema, a patto che il disco sia un SSD veloce.
      </aside>

      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
        A tre giorni dall’uscita la conversione GGUF di unsloth di
        Qwen4-35B-A3B segna su Hugging Face circa 14,4 milioni di download,
        mentre il repository ufficiale di Qwen è intorno ai 133 mila. Sui
        download come misura abbiamo già espresso più di un dubbio, però
        uno scarto di cento a uno dice abbastanza chiaramente dove viene
        usato questo modello, cioè sulle macchine della gente con
        llama.cpp. Ed è proprio lì che la sua scelta di progetto più
        strana si fa sentire.
      </p>

      <h2>Cosa ha pubblicato Qwen</h2>
      <p>
        Qwen4-35B-A3B è il primo modello aperto della serie Qwen4, mentre
        l’ammiraglia, Qwen4-Max, resta disponibile solo attraverso l’API di
        Qwen. Quello aperto è un mixture-of-experts da 35 miliardi di
        parametri, di cui circa 3 attivi per ogni token, con licenza Apache
        2.0. I suoi 40 livelli sono organizzati in dieci blocchi identici,
        ognuno con tre livelli ad attenzione lineare (Gated DeltaNet) seguiti
        da uno ad attenzione sparsa, ed è con questa combinazione che Qwen
        arriva a un contesto nativo di 1.048.576 token senza pagare in
        memoria una cache da un milione di token. Legge anche immagini e
        video.
      </p>
      <p>
        Per chi legge questo sito però la cosa importante è una riga della
        scheda che si salta facilmente: 35 miliardi di parametri &ldquo;più
        20B di embedding n-gram e 2B di MTP&rdquo;. I 2 miliardi sono un
        livello di previsione su più token, che serve alla decodifica
        speculativa. I 20 miliardi sono una tabella con dieci milioni di
        voci per le coppie e le terne di token più frequenti, che il modello
        consulta al secondo livello. Secondo Qwen la tabella migliora la
        qualità &ldquo;senza calcolo aggiuntivo né memoria extra sugli
        acceleratori&rdquo;, e la parte interessante è la seconda.
      </p>

      <h2>Una ricerca in tabella, senza moltiplicazioni</h2>
      <p>
        Quasi tutti i pesi di un modello linguistico entrano in qualche
        moltiplicazione di matrici, quindi a ogni token devono stare in un
        posto veloce, nella memoria della GPU o almeno nella RAM. Con una
        tabella di consultazione va diversamente: per ogni token il modello
        prende le poche righe che corrispondono al testo appena letto e
        lascia stare tutte le altre, che sono milioni. Quelle poche righe
        possono arrivare anche da una memoria più lenta senza bloccare
        tutto, perché ogni volta se ne legge pochissimo.
      </p>
      <p>
        L’idea l’avevamo già vista a novembre con{" "}
        <Link href="/it/blog/deepseek-v4-1-flash-the-lab-quant">DeepSeek V4.1 Flash</Link>,
        dove la memoria Engram da 196 miliardi di parametri sta in un file
        separato da 111 GB che llama.cpp tiene mappato sul disco. Non a caso
        unsloth, nel suo repository, chiama &ldquo;engram&rdquo; anche la
        tabella di Qwen, mentre i convertitori di llama.cpp la chiamano
        tabella di embedding per livello. Su DeepSeek quel trucco faceva la
        differenza fra un modello che nessuno poteva far girare e uno che
        stava in 192 GB. Su Qwen4 la scala è molto più piccola, e serve a
        tenere fuori dalla memoria 20 dei 57 miliardi di parametri che il
        modello si porta dietro.
      </p>

      <h2>Quanto si scarica e quanto serve</h2>
      <p>
        Ogni build di unsloth è fatta di due file. Nel primo c’è il modello
        vero e proprio, nel secondo solo la tabella di n-grammi, che pesa
        11,5 GB in IQ4_NL per tutte le build fino a UD-Q4_K_XL, 15,4 GB in
        Q5_1 per quelle a 5 bit e 21,8 GB in Q8_0 per le più grandi. Con le
        impostazioni predefinite llama.cpp mappa il secondo file e ne legge
        le righe quando gli servono, per cui in memoria deve entrare il
        primo file più il contesto.
      </p>
      <ul>
        <li><strong>UD-Q2_K_XL:</strong> 16,2 GB in memoria, 27,7 GB da scaricare.</li>
        <li><strong>UD-Q3_K_XL:</strong> 19,4 GB in memoria, 30,9 GB da scaricare.</li>
        <li><strong>UD-Q4_K_XL:</strong> 24,7 GB in memoria, 36,2 GB da scaricare.</li>
        <li><strong>Q8_0:</strong> 38,2 GB in memoria, 60 GB da scaricare.</li>
      </ul>
      <p>
        In pratica la build a 3 bit sta su una scheda da 24 GB con spazio
        per il contesto, quella a 4 bit su un Mac da 32 o 36 GB, e siccome
        i parametri attivi per token sono solo 3 miliardi, una GPU con poca
        memoria può spostare una parte del modello sulla CPU senza che
        diventi inutilizzabile. unsloth dice che la sua app desktop fa
        girare la build a 3 bit con 18 GB di RAM lasciando la tabella
        sull’SSD. Lo dicono loro, noi non l’abbiamo verificato.
      </p>
      <p>
        I due convertitori principali raccontano la tabella in modo un po’
        diverso. Nelle note della build di ggml-org c’è scritto che viene
        caricata dal disco solo quando serve e non resta in RAM, mentre la
        guida di unsloth, per chi usa una GPU, aggiunge l’opzione{" "}
        <code>-ot per_layer_token_embd=CPU</code>, che la tiene nella
        memoria di sistema invece che nella VRAM. Le due cose stanno insieme
        benissimo: alla tabella la memoria della scheda video non serve
        mai, e se le sue righe stiano sul disco o nella cache dei file del
        sistema operativo dipende da quanta RAM resta libera. Se la vostra
        build prova a caricarla sulla GPU, l’opzione di unsloth risolve.
      </p>

      <h2>Il conto lo paga il disco</h2>
      <p>
        Una tabella letta dal disco a ogni token fa entrare il disco nel
        percorso dell’inferenza, cosa che con un modello di questa taglia
        non avevamo ancora visto. Su un SSD NVMe recente qualche piccola
        lettura casuale per token costa poco, su un disco meccanico, un box
        USB lento o una cartella di rete il discorso cambia parecchio. Non
        abbiamo trovato misure pubblicate su quanto cali la velocità di
        generazione passando da un SSD veloce a uno lento, e noi non ne
        abbiamo fatte, quindi per ora l’unica regola sicura è mettere i
        file sul disco più veloce che avete.
      </p>
      <p>
        È nella tabella, poi, che si perde un po’ di qualità. unsloth ha
        misurato l’errore di ogni formato rispetto alla tabella originale
        in BF16: circa 7,6 per cento per riga in IQ4_NL, 3,8 in Q5_1 e 0,5
        in Q8_0. Con un’opzione arrivata da poco in llama.cpp,{" "}
        <code>--ple</code>, si può abbinare qualsiasi tabella a qualsiasi
        build, quindi un modello a 4 bit può usare la tabella Q8_0 con una
        decina di GB in più sul disco e nessun GB in più sulla scheda
        video. Quanto renda in termini di benchmark non l’ha pubblicato
        nessuno, ma se lo spazio c’è la prova costa poco.
      </p>

      <h2>Con cosa gira oggi</h2>
      <p>
        Il supporto è entrato in llama.cpp con la pull request 33626, unita
        il 3 dicembre, e nell’intestazione dei file GGUF l’architettura è
        indicata come <code>qwen4exp</code>. Qualsiasi build da quel giorno
        in poi carica i file. Ollama e LM Studio usano ciascuno una propria
        copia di llama.cpp, quindi prima di farlo girare devono aspettare il
        prossimo aggiornamento. Il grafico dei benchmark di Qwen mescola
        prove fatte in casa con numeri presi da Artificial Analysis e da
        Mercor, e per i confronti indipendenti ci vorrà qualche settimana.
      </p>
      <p>
        Qwen4-35B-A3B adesso è nel <Link href="/it/picker">picker</Link> con
        le quattro build di unsloth elencate sopra, e la memoria richiesta
        conta solo il primo file. Su una scheda da 24 GB si affianca a{" "}
        <Link href="/it/blog/qwen-3-8-27b-the-release-that-landed">Qwen3.8-27B</Link>,
        che è denso, collaudato e gira ovunque. Qwen4 è quello da provare se
        vi serve il contesto lungo o volete un modello pensato per sessioni
        lunghe con gli agenti. In quel caso, prima di scaricare i 31 o 36
        GB, conviene guardare anche su quale disco finiranno, cosa che
        finora per un modello di questa taglia non avevamo mai dovuto
        consigliare.
      </p>
    </article>
  );
}
