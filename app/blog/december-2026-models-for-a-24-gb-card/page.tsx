import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Muse Glimmer, Inkling, Velvet2 and Mistral 5 Nano: what fits a 24 GB card",
  description:
    "Muse Glimmer 1.5, Inkling 2 Mini and the Italian Velvet2 all arrived in the last few weeks and all aim at single-GPU machines. Mistral 5 Nano is far bigger than its name, yet runs on one card with enough system RAM. What each one needs, and what runs it today.",
  alternates: {
    canonical: "/blog/december-2026-models-for-a-24-gb-card",
    languages: {
      en: "/blog/december-2026-models-for-a-24-gb-card",
      it: "/it/blog/december-2026-models-for-a-24-gb-card"
    }
  }
};

export default function PostDecember24GB() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Hardware · 8 min · December 30, 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">
        Muse Glimmer, Inkling, Velvet2 and Mistral 5 Nano: what fits a 24 GB card
      </h1>

      <aside className="mt-5 rounded-md border border-brand/30 bg-brand/5 p-4 text-sm leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">In plain English:</strong>{" "}
        if you have one graphics card with 24 GB of memory, the strongest new
        model you can run on it today is Meta&apos;s Muse Glimmer 1.5, at
        about 18 GB in its 4-bit version. Inkling 2 Mini is weaker but much
        faster. Velvet2, from the Italian company Almawave, is small and
        good with European languages, but you cannot run it with the usual
        tools yet. Mistral 5 Nano is much bigger than its name,
        but as a mixture-of-experts it runs on a 24 GB card at a good speed
        if the computer also has 64 GB of RAM.
      </aside>

      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
        A chart from the Local LLM Leaderboard went round r/LocalLLM this
        week. It plots the score of each local build on 113 agentic coding
        tasks from DeepSWE against the minimum memory it needs, on a log
        scale, and the top left corner of it, the part that a single 24 GB
        card can reach, has filled up in a month. We had already covered{" "}
        <Link href="/blog/qwen4-35b-weights-that-stay-on-disk">Qwen4-35B-A3B</Link>{" "}
        on December 7, so what follows is about the others, plus one model
        from Italy that is not on the chart at all. One warning before the
        numbers: that leaderboard measures code and agents and nothing else,
        and on other tasks the order could change.
      </p>

      <h2>Muse Glimmer 1.5: the strongest, with an odd gap</h2>
      <p>
        Meta Superintelligence Labs released Muse Glimmer 1.5 on December
        18 under Apache 2.0. It is the same 30-billion-parameter dense
        model as version 1.0 (29.6 billion, with a built-in vision encoder),
        and what changed is the training on top. The context window went
        from 131 thousand tokens to just over a million, and it now reads
        video as well as images. On DeepSWE Meta reports 74.1 against 63.0
        for Qwen4-35B-A3B, and Artificial Analysis gives it 34 on its
        Intelligence Index, the best score it has measured for an open model
        under 40 billion parameters. On the Reddit chart its 4-bit builds
        sit around 70 at roughly 20 GB, and the Q8_0 near 78, ahead of
        everything else under 32 GB.
      </p>
      <p>
        The same Artificial Analysis evaluation has a detail worth knowing
        before you pick it for everything. On its knowledge test, Glimmer
        1.5 declines to answer 51 percent of the questions, against 5
        percent for 1.0, and its hallucination rate drops from 84 to 34
        percent as a result. That works well for an agent that edits code
        and calls tools, where a refusal is cheaper than an invented
        function name, and less well if you wanted a local model to ask
        about history or chemistry.
      </p>
      <p>
        unsloth publishes the GGUF ladder. The UD-Q4_K_XL file is 15.7 GB,
        UD-Q5_K_XL 21.8 GB and Q8_0 29.6 GB. Being dense, the model reads
        every weight for every token, so it wants to live entirely on the
        GPU: on a 24 GB card the 4-bit build is the natural choice, and it
        still leaves room for context, or for the 1.7 GB vision projector
        if you need images. Text runs on stock llama.cpp, since the
        architecture is the one 1.0 already used; images and video need
        build b13489 or later. Meta also ships small DFlash-2 drafter
        models for speculative decoding, at 1.9 GB for the 4-bit one, which
        speed up generation on runtimes that support them.
      </p>

      <h2>Inkling 2 Mini, quick but well behind on code</h2>
      <p>
        Thinking Machines Lab put Inkling 2 Mini out on November 20, also
        under Apache 2.0 with an acceptable use policy on top. Its design is
        the unusual one in this group. It is a mixture-of-experts with 26.4
        billion parameters and 24 layers, but the middle 12 layers run three
        times for each token, so every token goes through 48 layer passes.
        A single pass activates 3.4 billion parameters, the three passes
        bring the effective figure to about 5.4 billion, and that is still
        few enough to make it fast on a Mac as well as on a graphics card.
      </p>
      <p>
        llama.cpp has supported it since November 21 under the name{" "}
        <code>inkling2_loop</code>, and ggml-org publishes the files: 17.6
        GB at IQ4_NL (or NVFP4, which keeps the original FP4 experts and
        suits Blackwell GPUs better) and 27.8 GB at Q8_0. On a 24 GB card
        the 4-bit build leaves room for about 64 thousand tokens of
        context; every loop pass keeps its own cache, so long contexts cost
        more than the active parameter count suggests. Ollama runs it with{" "}
        <code>ollama run inkling-2-mini</code>.
      </p>
      <p>
        Thinking Machines&apos; own table puts it level with Qwen3.8-27B on
        SWE-bench Verified, at 79.2 percent with its own harness. The
        Reddit chart tells a different story: its builds sit between about
        30 and 41 points, far below Glimmer. The two numbers measure
        different things with different harnesses, and we have not run
        either, but the gap is wide enough that we would not choose Inkling
        for long coding sessions. Its case is speed, and machines with 16 to
        24 GB where a dense 30B is a squeeze.
      </p>

      <h2>Mistral 5 Nano, half on the card and half in RAM</h2>
      <p>
        Mistral released Mistral 5 Nano and Mistral 5 Flash on December 17,
        both as previews and both pretrained together with NVIDIA&apos;s
        Nemotron team, which is why the repositories call them NemoChonk.
        Nano is a mixture-of-experts with 95.2 billion parameters and about
        6.7 billion active per token, with a million tokens of context and
        image input. Artificial Analysis scores it 36, two points above
        Glimmer. Flash is a 422-billion-parameter model for servers.
      </p>
      <p>
        Despite the name, the whole of Nano does not fit in a 24 GB card.
        Mistral rates its MXFP4 checkpoint, about 63 GB, for one H100 or
        H200. The smallest unsloth GGUF, UD-IQ2_XXS, is already 26.8 GB;
        UD-Q4_K_XL is 53.4 GB, and on the Reddit chart its builds sit
        between roughly 56 and 90 GB, because that chart counts the memory
        for the whole model. Being a mixture-of-experts, though, it only
        uses a small slice of those weights for each token, and the rest
        can wait in system RAM. That changes the picture more than the
        file sizes suggest. In a test posted on r/LocalLLaMA on December
        29, the Atomic Chat team ran the 53.4 GB MXFP4 build on an RTX 3090
        with 64 GB of RAM: 39 tokens per second with stock llama.cpp (build
        b13747, expert cache off), 60 with the Strata engine and 78 with
        their own, which moves experts onto the GPU while the model is
        writing. They are the developers of that engine, the prompt was 4
        thousand tokens and speculative decoding was off, so take the top
        figure as a best case; the llama.cpp number is the one anybody can
        reproduce, and it is already a comfortable reading speed.
      </p>
      <p>
        What you need, then, is a 24 GB card plus 64 GB of system RAM, and
        some patience with the setup: <code>--n-cpu-moe</code> or the
        llama.cpp expert cache, which is off by default. Prompt processing
        is where offloading still hurts, and with long agent sessions the
        time to the first token grows. A paper posted on arXiv on December
        29 goes further and fits the whole model on a 32 GB RTX 5090, with
        an engine written for the purpose.
      </p>
      <p>
        The licence is also different from the others here. The Mistral 5
        Ecosystem Open-Weight License is a modified MIT that is free for
        most uses, but companies above a billion dollars of annual revenue
        and anyone serving the model as an API need a separate agreement.
        llama.cpp supports it from build b13445, Ollama from 0.40.25. If
        you enter your system RAM next to the VRAM, our{" "}
        <Link href="/picker">picker</Link> now takes this route into account
        and lists Nano among the bigger models for a 24 GB card with 64
        GB of RAM.
      </p>

      <h2>Velvet2, the Italian model that still needs a server</h2>
      <p>
        Almawave Labs published Velvet2-12B-A2.7B on December 22, under
        Apache 2.0. It is a mixture-of-experts with 12.6 billion parameters,
        30 layers and 64 experts per layer, of which 8 work on each token,
        for about 2.7 billion active. It was trained from scratch on about 7
        trillion tokens on Leonardo, the supercomputer hosted by CINECA in
        Bologna, and it covers all 24 official languages of the European
        Union, with 131 thousand tokens of context, a reasoning mode that
        can be switched off and multi-token prediction for faster output.
        Almawave says it reasons directly in Italian, Spanish, French,
        German and Portuguese instead of going through English, and its
        tables, run by the company against other European and international
        open models, show it ahead on reading comprehension (77.8 on SQuAD).
      </p>
      <p>
        The problem for anyone who wants to run it locally is practical.
        The weights are only in BF16, 25.3 GB, which on its own is more
        than a 24 GB card holds. The architecture, <code>velvet_moe</code>,
        needs custom code in transformers or the vLLM plugin that Almawave
        ships in the repository; llama.cpp does not know it, so there is no
        GGUF, no Ollama and no LM Studio. The repository also asks you to
        accept its terms before downloading, with automatic approval. With
        2.7 billion active parameters it should be very fast once 4-bit
        builds exist, and those should take well under 10 GB. For now it is
        a model for people who already run vLLM on a server.
      </p>

      <h2>What we changed in the catalogue</h2>
      <p>
        Muse Glimmer 1.5, Inkling 2 Mini and Mistral 5 Nano are now in the{" "}
        <Link href="/picker">picker</Link>, with the files listed above and
        memory figures that add a modest context to each file size.
        Velvet2 is in the <Link href="/models">directory</Link> with a note
        on what is missing, and it will move to the picker when a GGUF
        appears. For a single 24 GB card our order today is Muse Glimmer
        1.5 at UD-Q4_K_XL for code and agents,{" "}
        <Link href="/blog/qwen-3-8-27b-the-release-that-landed">Qwen3.8-27B</Link>{" "}
        if you want a model with broader knowledge, and Inkling 2 Mini
        when speed matters more than the last few points. If the machine
        also has 64 GB of RAM, Mistral 5 Nano with its experts offloaded is
        worth a try next to Glimmer, and it may well beat it on harder
        tasks; nobody has published a like-for-like comparison yet. Qwen4-35B-A3B
        stays the choice for very long contexts, provided you have a fast
        SSD for its table.
      </p>
    </article>
  );
}
