<script lang="ts">
  import { homepageCopy } from "$lib/homepageCopy";
  import { language } from "$lib/stores/language";

  $: copy = homepageCopy[$language].whyUseUs;
  $: dinerResearch = copy.benefits[0];
  $: googleResearch = copy.benefits[1];
</script>

<section class="border-b border-white/10 bg-[#354337] px-4 py-20 text-[#f5f2e9] sm:px-6 sm:py-24 lg:px-8">
  <div class="mx-auto max-w-6xl">
    <header class="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
      <h2 class="max-w-xl font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold leading-none tracking-[-0.045em] text-[#f5f2e9] sm:text-6xl">
        {copy.title}
      </h2>
      <p class="max-w-xl text-sm leading-7 text-[#cbd3c8] sm:text-base">{copy.subtitle}</p>
    </header>

    <div class="mt-12 grid border-y border-white/15 lg:grid-cols-12">
      <article class="py-8 sm:py-10 lg:col-span-7 lg:pr-12">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-6xl font-semibold tracking-[-0.055em] text-[#dce7d7] sm:text-7xl">{dinerResearch.eyebrow}</p>
        <h3 class="mt-5 max-w-xl font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.03em] text-[#f5f2e9] sm:text-3xl">{dinerResearch.title}</h3>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-[#cbd3c8] sm:text-base">{dinerResearch.text}</p>
        <a href={dinerResearch.sourceUrl} target="_blank" rel="noreferrer" class="mt-6 inline-flex text-xs font-medium text-[#dce7d7] underline decoration-[#98aa97] underline-offset-4 hover:text-white">{dinerResearch.source}</a>
      </article>

      <article class="border-t border-white/15 py-8 sm:py-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-12">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-lg italic text-[#dce7d7]">{googleResearch.eyebrow}</p>
        <h3 class="mt-5 font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.03em] text-[#f5f2e9] sm:text-3xl">{googleResearch.title}</h3>
        <p class="mt-3 text-sm leading-7 text-[#cbd3c8] sm:text-base">{googleResearch.text}</p>
        <a href={googleResearch.sourceUrl} target="_blank" rel="noreferrer" class="mt-6 inline-flex text-xs font-medium text-[#dce7d7] underline decoration-[#98aa97] underline-offset-4 hover:text-white">{googleResearch.source}</a>
      </article>
    </div>

    <div class="grid border-b border-white/15 md:grid-cols-2">
      {#each copy.benefits.slice(2) as benefit, index}
        <article class={`py-7 md:py-9 ${index === 0 ? "border-b border-white/15 md:border-b-0 md:border-r md:pr-10" : "md:pl-10"}`}>
          <p class="text-xs font-semibold text-[#aebcae]">{benefit.eyebrow}</p>
          <h3 class="mt-2 font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.025em] text-[#f5f2e9]">{benefit.title}</h3>
          <p class="mt-2 max-w-xl text-sm leading-6 text-[#cbd3c8]">{benefit.text}</p>
        </article>
      {/each}
    </div>

    <div class="mt-8 text-center">
      <a href="/pricing" class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#f5f2e9] underline decoration-[#98aa97] underline-offset-4 transition-colors hover:text-white">
        {copy.cta}
        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m7 4 6 6-6 6" /></svg>
      </a>
    </div>
  </div>
</section>
