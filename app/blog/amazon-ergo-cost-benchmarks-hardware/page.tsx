import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  "title": "Amazon Ergo: what it costs, how it benchmarks, and why it won’t run on your PC",
  "description": "Amazon’s new open-weight model activates 55 billion parameters per token, but the smallest official download is 626 GB. Trying it on Bedrock can cost a few cents. Those are two very different ways to use the same model.",
  "alternates": {
    "canonical": "/blog/amazon-ergo-cost-benchmarks-hardware",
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
        Models · 6 min · December 2, 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">Amazon Ergo: what it costs, how it benchmarks, and why it won’t run on your PC</h1>
      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">Amazon’s new open-weight model activates 55 billion parameters per token, but the smallest official download is 626 GB. Trying it on Bedrock can cost a few cents. Those are two very different ways to use the same model.</p>
      <p>Two numbers explain the gap between Amazon Ergo’s model card and the hardware on your desk: 55 billion and 626 gigabytes. The first is how many parameters Ergo activates for each token. The second is the size of the smallest official download. The active count sounds like a workstation model; the checkpoint is the reason you won’t be running it on an RTX 3090.</p>

      <p>Amazon <a href="https://www.aboutamazon.com/amazon-ergo">introduced Ergo on December 1</a> at re:Invent. It is built primarily for coding agents that can read a repository, make changes, run tests and revisit a patch when it fails. You can download its weights or call the model on Amazon Bedrock. We have not run Ergo ourselves; the figures below come from the launch documentation and published tests.</p>

      <h2>55 billion active does not mean 55 billion to load</h2>

      <p>Ergo is a mixture-of-experts model. Each token uses a fraction of the network: <strong>55 billion active parameters out of 1.1 trillion in total</strong>. That limits the computation per token, but which experts are needed can change from token to token, so the system still needs access to the full set of weights.</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Official format</th>

            <th scope="col" className="px-3 py-2 text-left">Download size</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">MXFP4</th>

              <td className="px-3 py-2 tabular-nums">626 GB</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">MXFP8</th>

              <td className="px-3 py-2 tabular-nums">1.17 TB</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">BF16</th>

              <td className="px-3 py-2 tabular-nums">2.22 TB</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>These are download sizes from the <a href="https://huggingface.co/Amazon-FMR/Ergo">official model card</a>, not exact VRAM requirements. Budget separately for the serving engine, the context cache and concurrent requests. Ergo accepts up to 1,048,576 context tokens and can generate up to 131,072 output tokens; those are model limits, not what the smallest serving configuration is guaranteed to handle. It is text-only, so it cannot read screenshots or diagrams.</p>

      <p>A 24 GB RTX 3090 or a 32 GB RTX 5090 is nowhere near the official sizes. Even a <a href="https://www.apple.com/mac-studio/specs/">512 GB Mac Studio</a> cannot hold the smallest checkpoint fully resident as distributed. The <a href="https://docs.sglang.io/cookbook/autoregressive/Amazon/Ergo">SGLang recipe</a> documents four GB300 accelerators as one starting point for MXFP4. There is also a <a href="https://recipes.vllm.ai/Amazon-FMR/Ergo">vLLM recipe</a>. These are infrastructure configurations, not desktop installs.</p>

      <h2>What you pay on Bedrock</h2>

      <p>The <a href="https://aws.amazon.com/products/ergo/pricing/">AWS price sheet</a> lists these amounts in US dollars per million tokens:</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Inference profile</th>

            <th scope="col" className="px-3 py-2 text-left">Input</th>

            <th scope="col" className="px-3 py-2 text-left">Output</th>

            <th scope="col" className="px-3 py-2 text-left">Cache read</th>

            <th scope="col" className="px-3 py-2 text-left">30-minute cache write</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">Global Cross-Region</th>

              <td className="px-3 py-2 tabular-nums">$1.00</td>

              <td className="px-3 py-2 tabular-nums">$3.00</td>

              <td className="px-3 py-2 tabular-nums">$0.03</td>

              <td className="px-3 py-2 tabular-nums">$1.25</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">US Cross-Region</th>

              <td className="px-3 py-2 tabular-nums">$1.10</td>

              <td className="px-3 py-2 tabular-nums">$3.30</td>

              <td className="px-3 py-2 tabular-nums">$0.033</td>

              <td className="px-3 py-2 tabular-nums">$1.375</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>At the Global rate, <strong>100,000 input tokens and 20,000 billable output tokens cost $0.16</strong>, with no cache or additional services. Five attempts at those volumes cost $0.80. The number I would track is the cost of a patch that passes its tests and survives review. The model always reasons, according to Amazon, which can add output tokens even on simple jobs.</p>

      <p>You can call Ergo from AWS’s Milan region, but the <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html">Bedrock model card</a> lists only Global routing from Milan. Traffic can be processed outside the EU. AWS says it does not retain prompts or outputs for Ergo on Bedrock; zero retention is not the same thing as residency.</p>

      <h2>The benchmarks do not all tell the same story</h2>

      <p>These scores are from <a href="https://www.aboutamazon.com/amazon-ergo">Amazon’s launch comparison</a>, which includes some public leaderboard results. Compare models within each row, not scores across tests.</p>

      <div className="overflow-x-auto my-6">

        <table className="w-full min-w-max border-collapse text-sm">

          <thead><tr className="border-b border-slate-300 dark:border-slate-700">

            <th scope="col" className="px-3 py-2 text-left">Benchmark</th>

            <th scope="col" className="px-3 py-2 text-left">Ergo</th>

            <th scope="col" className="px-3 py-2 text-left">Kimi K3.1 Pro</th>

            <th scope="col" className="px-3 py-2 text-left">Claude Opus 5.5</th>

            <th scope="col" className="px-3 py-2 text-left">GPT‑6 Astra</th>

          </tr></thead>

          <tbody>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">DeepSWE, pass@1</th>

              <td className="px-3 py-2 tabular-nums">74.2</td>

              <td className="px-3 py-2 tabular-nums">77.9</td>

              <td className="px-3 py-2 tabular-nums">71.3</td>

              <td className="px-3 py-2 tabular-nums">71.2</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">FrontierSWE v2, score</th>

              <td className="px-3 py-2 tabular-nums">31.5</td>

              <td className="px-3 py-2 tabular-nums">29.3</td>

              <td className="px-3 py-2 tabular-nums">62.3</td>

              <td className="px-3 py-2 tabular-nums">65.5</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">Terminal-Bench 4.0, pass@1</th>

              <td className="px-3 py-2 tabular-nums">46.2</td>

              <td className="px-3 py-2 tabular-nums">63.3</td>

              <td className="px-3 py-2 tabular-nums">65.2</td>

              <td className="px-3 py-2 tabular-nums">58.3</td>

            </tr>

            <tr className="border-b border-slate-200 dark:border-slate-800">

              <th scope="row" className="px-3 py-2 text-left font-medium">FMR-Bench AI SWE, Amazon internal, pass@1</th>

              <td className="px-3 py-2 tabular-nums">65.4</td>

              <td className="px-3 py-2 tabular-nums">58.6</td>

              <td className="px-3 py-2 tabular-nums">85.3</td>

              <td className="px-3 py-2 tabular-nums">80.8</td>

            </tr>

          </tbody>

        </table>

      </div>

      <p>Ergo leads Opus and Astra on DeepSWE but trails Kimi. On FrontierSWE v2 it trails both closed models by a wide margin, and on Terminal-Bench all three rivals in the table are ahead. On its internal AI SWE suite, Amazon also reports 14.3 minutes and $1.41 per task for Ergo, against 21.7 minutes and $1.58 for Kimi. That is a result for one set of tasks, not what your own request will cost. <a href="https://artificialanalysis.ai/models/amazon-ergo/">Artificial Analysis</a> offers a separate set of measurements with its own methodology.</p>

      <p>Amazon reports <strong>more than 400 output tokens per second</strong> on Bedrock with Trainium3. It advertises up to 2,200 in a limited Turbo preview without public launch pricing. Those figures describe generation speed, not the delay before the first token or the time an agent spends compiling, testing and correcting its work.</p>

      <h2>Self-hosting and the fine print</h2>

      <p>The <a href="https://huggingface.co/Amazon-FMR/Ergo/blob/main/LICENSE.md">Amazon Ergo license</a> allows commercial use, modification and redistribution subject to its terms. A separate written agreement is required if you offer Ergo as model-as-a-service and the relevant aggregate gross revenue, including affiliates, exceeds $20 million over twelve consecutive months. That condition is not a blanket cap on internal use or integration into a product that does not offer Ergo as a model service.</p>

      <p>With self-hosting you pay for accelerator time, storage, deployment and keeping the service available. Utilization matters: an idle server does not turn off its meter just because you had no tokens to generate. There is no single hourly price for running Ergo on your own infrastructure.</p>

      <h2>What I would try first</h2>

      <p>I would start on Bedrock with a non-sensitive repository, a small fix with known tests, and a longer refactor. Give Ergo and the incumbent the same instructions and limits. Count patches you would actually merge, along with retries, total time and total cost. A faster stream of tokens matters less if you spend the saved minutes reviewing and rewriting the result.</p>

      <p>If offline inference on the machine you already own is the requirement, start with the <Link href="/picker">RunLocal picker</Link> and find a smaller model that leaves room for both weights and context. Ergo is worth testing as a coding service. The 626 GB download is a good reason not to choose it as your next desktop model.</p>

      <p><Link href="/blog">All articles</Link></p>
    </article>
  );
}
