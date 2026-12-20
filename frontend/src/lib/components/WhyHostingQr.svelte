<script lang="ts">
  import { homepageCopy } from "$lib/homepageCopy";
  import { language } from "$lib/stores/language";

  $: copy = homepageCopy[$language].whyUseUs;
</script>

<section class="relative overflow-hidden border-b border-black/8 bg-[#f8f7f2] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
  <div class="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#dde4d8]/50" aria-hidden="true"></div>
  <div class="pointer-events-none absolute -right-36 bottom-8 h-80 w-80 rounded-full bg-[#e7ddd8]/40" aria-hidden="true"></div>

  <div class="relative mx-auto max-w-6xl">
    <header class="mx-auto max-w-3xl text-center">
      <h2 class="font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold leading-none tracking-[-0.045em] text-[#292c29] sm:text-6xl">
        {copy.title}
      </h2>
      <p class="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#626962] sm:text-base">{copy.subtitle}</p>
    </header>

    <div class="mt-10 grid gap-4 md:grid-cols-2">
      {#each copy.benefits as benefit, index}
        <article class={`relative min-h-48 overflow-hidden rounded-[1.25rem] border p-6 sm:p-7 ${index === 0 || index === 3 ? "border-[#c9d4c6] bg-[#e8eee4]" : "border-[#ddd8cd] bg-[#fffdf8]"}`}>
          <div class="flex h-11 w-11 items-center justify-center rounded-full border border-[#718071]/20 bg-white/55 text-[#526856]" aria-hidden="true">
            {#if index === 0}
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4z" /><path stroke-linecap="round" d="M15 15h2v2h3v3h-5v-5Zm5-4v2M11 20h2" /></svg>
            {:else if index === 1}
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linejoin="round" d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v6H7z" /></svg>
            {:else if index === 2}
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" /><path stroke-linecap="round" d="M3.5 9h17M3.5 15h17M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21M12 3C9.8 5.5 8.7 8.5 8.7 12S9.8 18.5 12 21" /></svg>
            {:else}
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linejoin="round" d="m4 20 8.5-8.5M14 3l1.2 3.8L19 8l-3.8 1.2L14 13l-1.2-3.8L9 8l3.8-1.2L14 3Z" /></svg>
            {/if}
          </div>
          <h3 class="mt-6 font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.025em] text-[#303630]">{benefit.title}</h3>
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
