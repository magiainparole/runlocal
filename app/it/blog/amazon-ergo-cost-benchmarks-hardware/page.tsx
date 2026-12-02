import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  "title": "Amazon Ergo: quanto costa, come va nei benchmark e perché non gira sul tuo PC",
  "description": "Il nuovo modello a pesi aperti di Amazon attiva 55 miliardi di parametri per token, ma il download più piccolo pesa 626 GB. Su Bedrock, invece, una prova può costare pochi centesimi. Sono due modi molto diversi di usare lo stesso modello.",
  "alternates": {
    "canonical": "/it/blog/amazon-ergo-cost-benchmarks-hardware",
    "languages": {
      "en": "/blog/amazon-ergo-cost-benchmarks-hardware",
      "it": "/it/blog/amazon-ergo-cost-benchmarks-hardware"
    }
  }
};

export default function ErgoPost() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Modelli · 6 min · 2 dicembre 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">Amazon Ergo: quanto costa, come va nei benchmark e perché non gira sul tuo PC</h1>
      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">Il nuovo modello a pesi aperti di Amazon attiva 55 miliardi di parametri per token, ma il download più piccolo pesa 626 GB. Su Bedrock, invece, una prova può costare pochi centesimi. Sono due modi molto diversi di usare lo stesso modello.</p>
      <p>Ci sono due numeri da tenere a mente quando si parla di Amazon Ergo: 55 miliardi e 626 gigabyte. Il primo è il numero di parametri che il modello usa per elaborare un token; il secondo è lo spazio occupato dalla versione più piccola che Amazon mette a disposizione. Se guardi soltanto il primo, Ergo sembra un modello da workstation. Se guardi il secondo, capisci perché su RunLocal vale la pena parlarne anche senza poterlo far girare su una RTX 3090.</p>

      <p>Amazon ha <a href="https://www.aboutamazon.com/amazon-ergo">presentato Ergo il 1° dicembre</a>, a re:Invent. Lo ha costruito soprattutto per il coding: un agente che legge un progetto, modifica il codice, esegue i test e torna sulle modifiche quando qualcosa non funziona. I pesi si possono scaricare; l’alternativa è chiamare il modello tramite Amazon Bedrock. Non ho eseguito Ergo su hardware locale: i risultati qui sotto sono quelli pubblicati al lancio, non misure di RunLocal.</p>

      <h2>55 miliardi attivi non sono 55 miliardi da caricare</h2>

      <p>Ergo è un <em>mixture of experts</em> (MoE). Per ogni token viene usata una parte della rete, non tutta. Il modello ha <strong>1.100 miliardi di parametri totali e 55 miliardi attivi per token</strong>. Questo riduce il calcolo necessario a ogni passaggio, ma gli esperti utilizzati possono cambiare da un token all’altro, quindi il sistema deve poter accedere all’intero insieme dei pesi.</p>

      <p>La <a href="https://huggingface.co/Amazon-FMR/Ergo">scheda ufficiale su Hugging Face</a> distingue tre download:</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Formato ufficiale</th>

            <th scope="col" className="px-3 py-2 text-left">Dimensione del download</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">MXFP4</th>

              <td className="px-3 py-2 tabular-nums">626 GB</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">MXFP8</th>

              <td className="px-3 py-2 tabular-nums">1,17 TB</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">BF16</th>

              <td className="px-3 py-2 tabular-nums">2,22 TB</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>Sono dimensioni dei file, non requisiti esatti di VRAM. Nel dimensionamento contano anche il formato effettivamente caricato, la memoria del motore di inferenza, la cache del contesto e il numero di richieste simultanee. La finestra arriva a 1.048.576 token, con un massimo dichiarato di 131.072 token in uscita: sono limiti del modello, non una promessa che la configurazione minima sostenga quel carico. Inoltre, questa versione è solo testuale: non legge screenshot o diagrammi.</p>

      <p>Una RTX 3090 da 24 GB e una 5090 da 32 GB sono fuori scala. Nemmeno un <a href="https://www.apple.com/it/mac-studio/specs/">Mac Studio con 512 GB di memoria unificata</a> può tenere interamente in memoria il checkpoint ufficiale più piccolo così com’è distribuito. Per orientarsi, la <a href="https://docs.sglang.io/cookbook/autoregressive/Amazon/Ergo">guida SGLang</a> documenta per MXFP4 un punto di partenza con quattro acceleratori GB300. C’è anche una <a href="https://recipes.vllm.ai/Amazon-FMR/Ergo">ricetta ufficiale di vLLM</a>. Sono configurazioni da infrastruttura, non istruzioni per installare Ergo su un desktop.</p>

      <h2>Quanto costa provarlo su Bedrock</h2>

      <p>Il <a href="https://aws.amazon.com/products/ergo/pricing/">listino AWS</a> riporta queste tariffe in dollari per milione di token:</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Profilo di inferenza</th>

            <th scope="col" className="px-3 py-2 text-left">Input</th>

            <th scope="col" className="px-3 py-2 text-left">Output</th>

            <th scope="col" className="px-3 py-2 text-left">Lettura cache</th>

            <th scope="col" className="px-3 py-2 text-left">Scrittura cache, 30 min</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">Global Cross-Region</th>

              <td className="px-3 py-2 tabular-nums">$1,00</td>

              <td className="px-3 py-2 tabular-nums">$3,00</td>

              <td className="px-3 py-2 tabular-nums">$0,03</td>

              <td className="px-3 py-2 tabular-nums">$1,25</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">US Cross-Region</th>

              <td className="px-3 py-2 tabular-nums">$1,10</td>

              <td className="px-3 py-2 tabular-nums">$3,30</td>

              <td className="px-3 py-2 tabular-nums">$0,033</td>

              <td className="px-3 py-2 tabular-nums">$1,375</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>A tariffa Global, <strong>100.000 token di input e 20.000 di output fatturato costano $0,16</strong>, senza cache né altri servizi. Se l’agente ripete lo stesso lavoro cinque volte con quei volumi, il conto arriva a $0,80. Perciò il numero da confrontare non è soltanto il prezzo per milione di token, ma la spesa per una modifica che supera i test e che qualcuno è disposto ad approvare. Amazon dice che Ergo usa sempre il ragionamento: anche su compiti semplici può generare più token del necessario.</p>

      <p>Dall’Italia puoi partire dalla regione AWS di Milano, ma la <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html">scheda Bedrock</a> indica per Ergo soltanto il profilo Global da quella regione: la richiesta può essere instradata fuori dall’UE. AWS dichiara che prompt e risposte non vengono conservati per questo servizio, ma la mancata conservazione non equivale alla residenza dei dati. Se devi tenere il codice in un’area specifica, verifica il percorso prima di collegare un repository riservato.</p>

      <h2>Benchmark: buoni risultati, ma dipende da quale riga leggi</h2>

      <p>Questi sono i risultati riportati nella <a href="https://www.aboutamazon.com/amazon-ergo">valutazione di lancio di Amazon</a>. I numeri si confrontano <strong>all’interno di ciascuna riga</strong>: le metriche e i compiti cambiano da un test all’altro.</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Test</th>

            <th scope="col" className="px-3 py-2 text-left">Ergo</th>

            <th scope="col" className="px-3 py-2 text-left">Kimi K3.1 Pro</th>

            <th scope="col" className="px-3 py-2 text-left">Claude Opus 5.5</th>

            <th scope="col" className="px-3 py-2 text-left">GPT‑6 Astra</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">DeepSWE, al primo tentativo</th>

              <td className="px-3 py-2 tabular-nums">74,2</td>

              <td className="px-3 py-2 tabular-nums">77,9</td>

              <td className="px-3 py-2 tabular-nums">71,3</td>

              <td className="px-3 py-2 tabular-nums">71,2</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">FrontierSWE v2, punteggio</th>

              <td className="px-3 py-2 tabular-nums">31,5</td>

              <td className="px-3 py-2 tabular-nums">29,3</td>

              <td className="px-3 py-2 tabular-nums">62,3</td>

              <td className="px-3 py-2 tabular-nums">65,5</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">Terminal-Bench 4.0, al primo tentativo</th>

              <td className="px-3 py-2 tabular-nums">46,2</td>

              <td className="px-3 py-2 tabular-nums">63,3</td>

              <td className="px-3 py-2 tabular-nums">65,2</td>

              <td className="px-3 py-2 tabular-nums">58,3</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">FMR-Bench AI SWE, test interno Amazon, al primo tentativo</th>

              <td className="px-3 py-2 tabular-nums">65,4</td>

              <td className="px-3 py-2 tabular-nums">58,6</td>

              <td className="px-3 py-2 tabular-nums">85,3</td>

              <td className="px-3 py-2 tabular-nums">80,8</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>Per alcuni confronti Amazon riprende i risultati delle classifiche pubbliche, come quelli di Opus e Astra su FrontierSWE v2. Su DeepSWE Ergo è avanti a Opus e Astra ma dietro a Kimi. Su FrontierSWE v2, invece, Opus e Astra prendono un vantaggio ampio, e su Terminal-Bench tutti e tre i concorrenti qui riportati lo precedono. Sul proprio test AI SWE, inoltre, Amazon riporta una media di 14,3 minuti e $1,41 per Ergo contro 21,7 minuti e $1,58 per Kimi. È una misura di quella suite, non il prezzo di una richiesta tipo. Per un confronto esterno c’è anche la <a href="https://artificialanalysis.ai/models/amazon-ergo/">scheda di Artificial Analysis</a>, con una suite e una metodologia proprie.</p>

      <p>Amazon dichiara <strong>oltre 400 token di output al secondo</strong> su Bedrock e Trainium3. La modalità Turbo, dichiarata fino a 2.200, è in anteprima limitata e al lancio non ha un prezzo pubblico. La velocità di generazione non è il tempo che passa prima di vedere il primo token e non include l’attesa per compilare il progetto, eseguire i test o chiedere all’agente di riprovare.</p>

      <h2>Pesi aperti, ma leggi la licenza prima di offrirlo come servizio</h2>

      <p>La <a href="https://huggingface.co/Amazon-FMR/Ergo/blob/main/LICENSE.md">licenza di Amazon</a> permette uso commerciale, modifica e ridistribuzione nel rispetto delle sue condizioni. Prevede però un accordo scritto separato per chi offre Ergo come <em>Model-as-a-Service</em> e supera i 20 milioni di dollari di ricavi lordi aggregati, affiliate incluse, in dodici mesi consecutivi. La soglia non è un divieto generale sull’uso interno o sull’integrazione in un prodotto che non offre il modello come servizio.</p>

      <p>Se gestisci tu l’inferenza, il costo si sposta dai token alle ore degli acceleratori, allo storage, alla disponibilità delle macchine e a chi mantiene il servizio. Non c’è un prezzo orario unico per “Ergo in locale”: dipende da come distribuisci i pesi e da quante richieste devi servire.</p>

      <h2>Come lo valuterei</h2>

      <p>Per provarlo, partirei da Bedrock con un repository non riservato, una piccola correzione di cui conosco già i test e un refactoring un po’ più lungo. Darei a Ergo e al modello che uso oggi le stesse istruzioni e gli stessi limiti. Alla fine conterei quattro cose: modifiche accettate senza riscriverle, tentativi, tempo totale e costo totale. È un confronto meno spettacolare dei token al secondo, ma risponde alla domanda che interessa davvero: quale dei due mi lascia meno lavoro dopo aver finito?</p>

      <p>Se invece il requisito è lavorare <strong>offline, sulla macchina che hai già</strong>, non comprerei hardware per far entrare Ergo a forza. Partirei dal <Link href="/it/picker">picker di RunLocal</Link> e sceglierei un modello più piccolo che lasci spazio sia ai pesi sia al contesto. Ergo merita un test come servizio di coding; come modello da scrivania, il punto di partenza resta quel download da 626 GB.</p>

      <p><Link href="/it/blog">Tutti gli articoli</Link></p>
    </article>
  );
}
