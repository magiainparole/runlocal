import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Qwen4-35B-A3B leaves a third of its weights on the disk",
  description:
    "The first open model of the Qwen4 series ships a 20-billion-parameter n-gram table that llama.cpp reads from storage instead of memory. That makes the download much bigger than the memory you need, and it changes how to size the hardware.",
  alternates: {
    canonical: "/blog/qwen4-35b-weights-that-stay-on-disk",
    languages: {
      en: "/blog/qwen4-35b-weights-that-stay-on-disk",
      it: "/it/blog/qwen4-35b-weights-that-stay-on-disk"
    }
  }
};

export default function PostQwen4() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-content">
      <p className="text-sm font-medium text-brand-dark dark:text-brand-light tracking-wide uppercase mb-2">
        Hardware · 7 min · December 7, 2026
      </p>
      <h1 className="text-4xl font-bold tracking-tight">
        Qwen4-35B-A3B leaves a third of its weights on the disk
      </h1>

      <aside className="mt-5 rounded-md border border-brand/30 bg-brand/5 p-4 text-sm leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">In plain English:</strong>{" "}
        Alibaba&apos;s Qwen team released its first open Qwen4 model on
        December 4. Part of it is a large lookup table that the software
        reads from your drive a little at a time, rather than loading into
        memory. So the files you download are bigger than the memory you
        need: the 4-bit version is a 36 GB download but asks for about 25
        GB of memory. It runs on a 32 GB Mac or a 24 GB graphics card with
        some help from system RAM, as long as the drive is a fast SSD.
      </aside>

      <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
        Three days after release, unsloth&apos;s GGUF conversion of
        Qwen4-35B-A3B shows about 14.4 million downloads on the Hugging Face
        Hub, against roughly 133,000 for Qwen&apos;s own repository. Download
        counts are a noisy signal, as we keep saying, but a gap of a hundred
        to one tells you where this model is being run: on people&apos;s
        machines, through llama.cpp. That is also where its most unusual
        design choice matters most.
      </p>

      <h2>What Qwen released</h2>
      <p>
        Qwen4-35B-A3B is the first open member of the Qwen4 series. The
        flagship, Qwen4-Max, stays behind Qwen&apos;s API. The open model is
        a mixture-of-experts with 35 billion parameters, of which about 3
        billion are active for each token, under Apache 2.0. Its 40 layers
        come in ten identical blocks, each made of three linear-attention
        layers (Gated DeltaNet) followed by one sparse-attention layer, and
        that mix is how Qwen gets a native context of 1,048,576 tokens
        without the memory bill of a million-token cache. It also reads
        images and video.
      </p>
      <p>
        The part that matters for this site is a line in the model card that
        is easy to skim past: 35 billion parameters &ldquo;plus 20B n-gram
        embedding and 2B MTP&rdquo;. The 2 billion are a multi-token
        prediction layer used for speculative decoding. The 20 billion are a
        table with ten million entries for common pairs and triples of
        tokens, consulted at layer 2. Qwen says the table improves quality
        &ldquo;without extra compute or accelerator memory overhead&rdquo;,
        and the second half of that sentence is the interesting one.
      </p>

      <h2>A lookup, not a multiplication</h2>
      <p>
        Most weights in a language model take part in matrix
        multiplications, so for every token they have to be somewhere fast,
        in GPU memory or at least in RAM. A lookup table works differently.
        For each token the model fetches a handful of rows that match the
        recent text and ignores the other millions. Those rows can come from
        slower storage without stalling everything, because so little is
        read at a time.
      </p>
      <p>
        We saw the same idea in November with{" "}
        <Link href="/blog/deepseek-v4-1-flash-the-lab-quant">DeepSeek V4.1 Flash</Link>,
        whose 196-billion-parameter Engram memory sits in a separate 111 GB
        file that llama.cpp keeps memory-mapped on disk. unsloth even calls
        Qwen&apos;s table &ldquo;engram&rdquo; in its repository, while the
        llama.cpp converters call it the per-layer embedding table. On
        DeepSeek it was the difference between a model nobody could run and
        one that fits in 192 GB. On Qwen4, at a much smaller scale, it keeps
        20 of the model&apos;s 57 billion stored parameters out of memory.
      </p>

      <h2>What you download and what you need</h2>
      <p>
        Every unsloth build of Qwen4-35B-A3B is two files. The first holds
        the model itself. The second holds only the n-gram table: 11.5 GB
        at IQ4_NL for every build up to UD-Q4_K_XL, 15.4 GB at Q5_1 for the
        5-bit builds and 21.8 GB at Q8_0 for the larger ones. With the
        default settings llama.cpp memory-maps that second file and reads
        rows from it as it needs them, so what has to fit in memory is the
        first file plus context.
      </p>
      <ul>
        <li><strong>UD-Q2_K_XL:</strong> 16.2 GB in memory, 27.7 GB to download.</li>
        <li><strong>UD-Q3_K_XL:</strong> 19.4 GB in memory, 30.9 GB to download.</li>
        <li><strong>UD-Q4_K_XL:</strong> 24.7 GB in memory, 36.2 GB to download.</li>
        <li><strong>Q8_0:</strong> 38.2 GB in memory, 60 GB to download.</li>
      </ul>
      <p>
        In practice the 3-bit build fits a 24 GB card with room for context,
        the 4-bit build fits a 32 or 36 GB Mac, and with only 3 billion
        active parameters per token a GPU short of memory can push part of
        the model to the CPU without becoming unusable. unsloth says its
        desktop app runs the 3-bit build in 18 GB of RAM by keeping the table
        on the SSD; that is their claim, and we have not checked it.
      </p>
      <p>
        The two main converters describe the table a little differently.
        The ggml-org build notes say it is loaded lazily from disk and does
        not stay resident in RAM. unsloth&apos;s guide adds the flag{" "}
        <code>-ot per_layer_token_embd=CPU</code> for GPU users, which keeps
        the table in system memory instead of VRAM. The two are compatible:
        the table never needs graphics memory, and whether its rows sit on
        the disk or in the operating system&apos;s file cache depends on how
        much RAM is free. If your build tries to put it on the GPU, that flag
        is the fix.
      </p>

      <h2>The cost lands on the drive</h2>
      <p>
        A table read from storage for every token makes the drive part of
        the inference path, and that is new for a model this size. On a
        recent NVMe SSD a few small random reads per token are cheap. On a
        spinning disk, a slow USB enclosure or a network share they will
        not be. We have not found a published measurement of how much
        generation speed changes between a fast SSD and a slow one, and we
        have not run one ourselves, so treat &ldquo;put the files on your
        fastest drive&rdquo; as the one safe rule for now.
      </p>
      <p>
        The table is also where some quality goes. unsloth measured the
        error of each format against the original BF16 table: a relative
        error of about 7.6 percent per row at IQ4_NL, 3.8 percent at Q5_1
        and 0.5 percent at Q8_0. Since a newer llama.cpp option,{" "}
        <code>--ple</code>, loads any table next to any build, you can pair
        a 4-bit model with the Q8_0 table for about 10 GB more of disk and
        no extra graphics memory. Nobody has published what that buys in benchmark
        terms. It is cheap to try if the disk space is there.
      </p>

      <h2>What runs it today</h2>
      <p>
        Support went into llama.cpp with pull request 33626, merged on
        December 3, and the GGUF headers declare the architecture as{" "}
        <code>qwen4exp</code>. Any build from that day on will load the
        files. Ollama and LM Studio ship their own copies of llama.cpp, so
        they need their next update before they can run it. Qwen&apos;s
        benchmark chart mixes its own runs with figures cited from
        Artificial Analysis and Mercor; independent comparisons will take a
        few weeks.
      </p>
      <p>
        Qwen4-35B-A3B is now in the <Link href="/picker">picker</Link> with
        the four unsloth builds above, and the memory it asks for counts only
        the first file. For a 24 GB card it sits next to{" "}
        <Link href="/blog/qwen-3-8-27b-the-release-that-landed">Qwen3.8-27B</Link>,
        which is dense, mature and runs everywhere. Qwen4 is the one to try
        if you need the long context or want a model built for long agent
        sessions. If you go that way, check which drive the 31 or 36 GB
        will land on before you start the download, something we had
        never needed to suggest for a model of this size.
      </p>
    </article>
  );
}
