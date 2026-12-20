<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import Navigation from "$lib/components/Navigation.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { language, type LanguageCode } from "$lib/stores/language";
  import { homepageCopy } from "$lib/homepageCopy";
  import { page } from "$app/stores";

  export let form: {
    success?: boolean;
    message?: string;
  } | null;

  let needsLanguages = false;
  let uploadFileInput: HTMLInputElement | null = null;
  let uploadLabel = "";

  let currentLang: LanguageCode = "en";
  const phoneHref = "tel:+35799824320";
  const whatsAppUrl = "https://wa.me/35799824320";
  const contactMetaDescriptions: Record<LanguageCode, string> = {
    en: "Send HostingQr your current menu or idea and we will prepare it for you.",
    it: "Invia a HostingQr il tuo menu attuale o la tua idea e lo prepareremo per te.",
    es: "Envía a HostingQr tu menú actual o tu idea y lo prepararemos por ti.",
    hr: "Pošaljite HostingQr-u svoj postojeći jelovnik ili ideju, a mi ćemo ga pripremiti za vas.",
  };
  const selectedFilesLabels: Record<LanguageCode, string> = {
    en: "files selected",
    it: "file selezionati",
    es: "archivos seleccionados",
    hr: "odabranih datoteka",
  };
  const callLabels: Record<LanguageCode, string> = {
    en: "Call",
    it: "Chiama",
    es: "Llamar al",
    hr: "Nazovi",
  };
  language.subscribe((value) => {
    currentLang = value;
  });

  $: copy = homepageCopy[currentLang].contactPage;
  $: selectedPlan = $page.url.searchParams.get("plan") ?? "";
  $: selectedBillingCycle = $page.url.searchParams.get("billingCycle") ?? "";

  function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    uploadLabel =
      files.length === 0
        ? ""
        : files.length === 1
          ? files[0].name
          : `${files.length} ${selectedFilesLabels[currentLang]}`;
  }
</script>

<Seo
  title={`${copy.title} - HostingQr`}
  description={contactMetaDescriptions[currentLang]}
  path="/contact"
/>

<div class="flex min-h-screen flex-col bg-[#f8f7f2]">
  <Navigation />

  <main class="relative flex-1 overflow-hidden px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
    <div class="pointer-events-none absolute -left-32 top-8 h-80 w-80 rounded-full bg-[#dde4d8]/55" aria-hidden="true"></div>
    <div class="pointer-events-none absolute -right-40 top-72 h-96 w-96 rounded-full bg-[#e7ddd8]/45" aria-hidden="true"></div>

    <section class="relative z-10 mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
      <header class="lg:sticky lg:top-28 lg:self-start">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-lg italic text-[#667266]">{copy.label}</p>
        <h1 class="mt-3 max-w-xl font-[Georgia,'Times_New_Roman',serif] text-5xl font-semibold leading-[0.98] tracking-[-0.045em] text-[#292c29] sm:text-6xl">
          {copy.title}
        </h1>
        <p class="mt-5 max-w-lg text-base leading-7 text-[#626962]">{copy.subtitle}</p>

        <ol class="mt-7 flex flex-wrap items-center gap-x-2 gap-y-3 text-xs text-[#4d554d]">
          {#each copy.steps as step, index}
            <li class="flex items-center gap-2">
              <span class="font-[Georgia,'Times_New_Roman',serif] italic text-[#718071]">0{index + 1}</span>
              <span class="font-medium">{step}</span>
              {#if index < copy.steps.length - 1}<span class="ml-1 text-[#8b9689]" aria-hidden="true">→</span>{/if}
            </li>
          {/each}
        </ol>

        <div class="mt-7 border-t border-[#697168]/20 pt-5">
          <p class="text-xs font-semibold text-[#394139]">{copy.directContact.title}</p>
          <div class="mt-2 flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <a href={whatsAppUrl} target="_blank" rel="noreferrer" class="font-medium text-[#526856] underline decoration-[#8fa08e] underline-offset-4 hover:text-[#344737]">{copy.directContact.whatsapp}</a>
            <a href={phoneHref} class="font-medium text-[#526856] underline decoration-[#8fa08e] underline-offset-4 hover:text-[#344737]">{callLabels[currentLang]} +357 99 824320</a>
          </div>
        </div>
      </header>

      <div class="rounded-[1.25rem] border border-[#ddd8cd] bg-[#fffdf8] p-5 sm:p-8 lg:p-10">
        {#if form?.success}
          <div class="mb-7 border-l-2 border-[#70806f] bg-[#e8eee4] px-4 py-3 text-sm leading-7 text-[#364036]" role="status">
            {copy.success}
          </div>
        {:else if form?.message}
          <div class="mb-7 border-l-2 border-rose-500 bg-rose-50 px-4 py-3 text-sm leading-7 text-rose-900" role="alert">
            {form.message}
          </div>
        {/if}

        <form method="POST" enctype="multipart/form-data" class="space-y-6">
          <input type="hidden" name="plan" value={selectedPlan} />
          <input type="hidden" name="billingCycle" value={selectedBillingCycle} />
          <label class="absolute left-[-9999px]" aria-hidden="true">
            Website
            <input name="website" type="text" tabindex="-1" autocomplete="off" />
          </label>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="name" class="mb-2 block text-sm font-medium text-stone-700">{copy.fields.name}</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxlength="100"
                class="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition-all focus:border-[#70806f] focus:ring-2 focus:ring-[#70806f]/15"
                placeholder={copy.placeholders.name}
              />
            </div>

            <div>
              <label for="email" class="mb-2 block text-sm font-medium text-stone-700">{copy.fields.email}</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                maxlength="254"
                class="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition-all focus:border-[#70806f] focus:ring-2 focus:ring-[#70806f]/15"
                placeholder={copy.placeholders.email}
              />
            </div>
          </div>

          <div>
            <div class="mb-2 flex items-center justify-between gap-3 text-sm font-medium text-stone-700">
              <label for="files">{copy.fields.files}</label>
              <span class="text-stone-500">{copy.helper.files}</span>
            </div>
            <input
              bind:this={uploadFileInput}
              id="files"
              name="files"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.pdf"
              class="sr-only"
              on:change={handleFileChange}
            />
            <div class="flex min-h-20 items-center gap-3 border border-dashed border-[#9ba59a] bg-[#f7f5ef] p-4">
              <button
                type="button"
                on:click={() => uploadFileInput?.click()}
                class="inline-flex min-h-11 shrink-0 items-center rounded-lg bg-[#526856] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#435746] focus:outline-none focus:ring-2 focus:ring-[#526856]/30"
              >
                {copy.helper.browse}
              </button>
              <span class="text-sm text-stone-500">{uploadLabel || copy.placeholders.files}</span>
            </div>
          </div>

          <div class="border-y border-stone-200 py-4">
            <label class="flex min-h-11 items-center gap-3 text-sm font-medium text-stone-800">
              <input
                bind:checked={needsLanguages}
                name="needsLanguages"
                type="checkbox"
                class="h-4 w-4 rounded border-stone-300 text-stone-900 accent-stone-900"
              />
              {copy.helper.languages}
            </label>

            {#if needsLanguages}
              <div class="mt-4">
                <label for="languages" class="mb-2 block text-sm font-medium text-stone-700">
                  {copy.fields.languages}
                </label>
                <input
                  id="languages"
                  name="languages"
                    type="text"
                    required={needsLanguages}
                    maxlength="500"
                  placeholder={copy.placeholders.languages}
                  class="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition-all focus:border-[#70806f] focus:ring-2 focus:ring-[#70806f]/15"
                />
              </div>
            {/if}
          </div>

          <div>
            <label for="message" class="mb-2 block text-sm font-medium text-stone-700">{copy.fields.message}</label>
            <textarea
              id="message"
              name="message"
              rows="6"
              required
              maxlength="4000"
              class="w-full resize-none rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition-all focus:border-[#70806f] focus:ring-2 focus:ring-[#70806f]/15"
              placeholder={copy.placeholders.message}
            ></textarea>
          </div>

          <button
            type="submit"
            class="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#394d3d] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#2f4133] focus:outline-none focus:ring-3 focus:ring-[#526856]/25"
          >
            {copy.fields.submit}
          </button>
        </form>
      </div>
    </section>
  </main>

  <Footer />
</div>
