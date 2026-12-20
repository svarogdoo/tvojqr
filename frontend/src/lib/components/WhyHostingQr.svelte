<script lang="ts">
  import { homepageCopy } from "$lib/homepageCopy";
  import { language } from "$lib/stores/language";

  $: copy = homepageCopy[$language].whyUseUs;
  $: dinerResearch = copy.benefits[0];
  $: googleResearch = copy.benefits[1];
</script>

<section class="relative overflow-hidden border-b border-black/8 bg-[#f8f7f2] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
  <div class="pointer-events-none absolute -right-36 top-12 h-80 w-80 rounded-full bg-[#dde4d8]/45" aria-hidden="true"></div>

  <div class="relative mx-auto max-w-6xl">
    <header class="mx-auto max-w-3xl text-center">
      <h2 class="font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold leading-none tracking-[-0.045em] text-[#292c29] sm:text-6xl">
        {copy.title}
      </h2>
      <p class="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#626962] sm:text-base">{copy.subtitle}</p>
    </header>

    <div class="mt-10 grid gap-4 lg:grid-cols-12">
      <article class="rounded-[1.4rem] border border-[#c5d0c2] bg-[#e8eee4] p-7 sm:p-9 lg:col-span-7">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-6xl font-semibold tracking-[-0.055em] text-[#405744] sm:text-7xl">{dinerResearch.eyebrow}</p>
        <h3 class="mt-5 max-w-xl font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.03em] text-[#303630] sm:text-3xl">{dinerResearch.title}</h3>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-[#596159] sm:text-base">{dinerResearch.text}</p>
        <a href={dinerResearch.sourceUrl} target="_blank" rel="noreferrer" class="mt-6 inline-flex text-xs font-medium text-[#526856] underline decoration-[#8fa08e] underline-offset-4 hover:text-[#344737]">{dinerResearch.source}</a>
      </article>

      <article class="rounded-[1.4rem] border border-[#ddd8cd] bg-[#fffdf8] p-7 sm:p-9 lg:col-span-5">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-lg italic text-[#667266]">{googleResearch.eyebrow}</p>
        <h3 class="mt-5 font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.03em] text-[#303630] sm:text-3xl">{googleResearch.title}</h3>
        <p class="mt-3 text-sm leading-7 text-[#626962] sm:text-base">{googleResearch.text}</p>
        <a href={googleResearch.sourceUrl} target="_blank" rel="noreferrer" class="mt-6 inline-flex text-xs font-medium text-[#526856] underline decoration-[#8fa08e] underline-offset-4 hover:text-[#344737]">{googleResearch.source}</a>
      </article>
    </div>

    <div class="mt-5 grid border-y border-[#697168]/20 md:grid-cols-2">
      {#each copy.benefits.slice(2) as benefit, index}
        <article class={`py-7 md:py-9 ${index === 0 ? "border-b border-[#697168]/20 md:border-b-0 md:border-r md:pr-10" : "md:pl-10"}`}>
          <p class="text-xs font-semibold text-[#687568]">{benefit.eyebrow}</p>
          <h3 class="mt-2 font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.025em] text-[#303630]">{benefit.title}</h3>
          <p class="mt-2 max-w-xl text-sm leading-6 text-[#626962]">{benefit.text}</p>
        </article>
      {/each}
    </div>

    <div class="mt-8 text-center">
      <a href="/pricing" class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#526856] underline decoration-[#8fa08e] underline-offset-4 transition-colors hover:text-[#344737]">
        {copy.cta}
        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m7 4 6 6-6 6" /></svg>
      </a>
    </div>
  </div>
</section>
