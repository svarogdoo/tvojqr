<script lang="ts">
  import { language, type LanguageCode } from "$lib/stores/language";
  import { translations } from "$lib/translations";
  import { openAnalyticsSettingsEvent } from "$lib/analyticsConsent";

  const currentYear = new Date().getFullYear();

  let currentLang: LanguageCode = "en";

  language.subscribe((value) => {
    currentLang = value;
  });

  $: t = translations[currentLang];
  $: copyright = t.footer.copyright.replace("2025", String(currentYear));

  function openAnalyticsSettings() {
    window.dispatchEvent(new CustomEvent(openAnalyticsSettingsEvent));
  }
</script>

<!-- Footer -->
<footer
  class="border-t border-white/8 bg-[#354337] px-4 py-10 text-[#cbd3c8] sm:px-6 lg:px-8"
>
  <div class="mx-auto max-w-6xl pt-8 text-center">
    <p class="font-medium text-[#f5f2e9]">{copyright}</p>
    <nav
      class="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm"
      aria-label="Footer navigation"
    >
      <a href="/terms" class="transition-colors hover:text-white">Terms</a>
      <a href="/privacy" class="transition-colors hover:text-white">Privacy</a>
      <a href="/contact" class="transition-colors hover:text-white">Contact</a>
      <button type="button" class="transition-colors hover:text-white" on:click={openAnalyticsSettings}>{t.footer.analyticsSettings}</button>
    </nav>
  </div>
</footer>
