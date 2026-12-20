<script lang="ts">
  import { homepageCopy } from "$lib/homepageCopy";
  import { language } from "$lib/stores/language";

  $: copy = homepageCopy[$language].whyUseUs;
</script>

<section class="border-b border-black/8 bg-[#f8f7f2] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
  <div class="mx-auto max-w-5xl rounded-lg bg-[#354337] px-5 py-7 text-[#f5f2e9] sm:px-8 sm:py-9">
    <h2 class="max-w-2xl font-[Georgia,'Times_New_Roman',serif] text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-4xl">
      {copy.title}
    </h2>

    <div class="mt-7 grid border-y border-white/15 md:grid-cols-2">
      {#each copy.benefits as benefit, index}
        <article class={`py-5 md:px-6 ${index < 3 ? "border-b border-white/15" : ""} ${index === 0 || index === 2 ? "md:border-r" : ""} ${index === 2 ? "md:border-b-0" : ""} ${index === 0 || index === 2 ? "md:pl-0" : "md:pr-0"}`}>
          <p class={`${index === 0 ? "font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold tracking-[-0.04em] text-[#dce7d7]" : "text-xs font-semibold text-[#aebcae]"}`}>{benefit.eyebrow}</p>
          <p class="mt-2 max-w-xl text-sm leading-6 text-[#d8ded5]">{benefit.text}</p>
          {#if benefit.source}
            <a href={benefit.sourceUrl} target="_blank" rel="noreferrer" class="mt-3 inline-flex text-[0.7rem] text-[#b9c6b8] underline decoration-[#829381] underline-offset-4 hover:text-white">{benefit.source}</a>
          {/if}
        </article>
      {/each}
    </div>
  </div>
</section>
