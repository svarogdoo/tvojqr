<script lang="ts">
  import { page } from "$app/stores";
  import {
    clearGoogleAnalyticsCookies,
    googleAnalyticsConsentKey,
    openAnalyticsSettingsEvent,
    type GoogleAnalyticsConsent,
  } from "$lib/analyticsConsent";
  import { googleTagManagerId } from "$lib/config";
  import { language, type LanguageCode } from "$lib/stores/language";
  import { onMount } from "svelte";

  const publicPaths = new Set(["/", "/pricing", "/contact", "/terms", "/privacy"]);
  const hasValidId = /^GTM-[A-Z0-9]+$/i.test(googleTagManagerId);
  const consentCopy: Record<LanguageCode, { title: string; text: string; accept: string; reject: string }> = {
    en: {
      title: "Optional analytics",
      text: "Google Analytics helps us understand which pages lead to enquiries. It loads only if you accept.",
      accept: "Allow analytics",
      reject: "No thanks",
    },
    es: {
      title: "Analítica opcional",
      text: "Google Analytics nos ayuda a saber qué páginas generan consultas. Solo se carga si aceptas.",
      accept: "Permitir analítica",
      reject: "No, gracias",
    },
    it: {
      title: "Analisi facoltativa",
      text: "Google Analytics ci aiuta a capire quali pagine generano richieste. Si carica solo se accetti.",
      accept: "Consenti analisi",
      reject: "No, grazie",
    },
    hr: {
      title: "Neobavezna analitika",
      text: "Google Analytics pomaže nam razumjeti koje stranice dovode do upita. Učitava se samo uz vaš pristanak.",
      accept: "Dopusti analitiku",
      reject: "Ne, hvala",
    },
  };

  let mounted = false;
  let settingsOpen = false;
  let consent: GoogleAnalyticsConsent | null = null;
  let currentLang: LanguageCode = "en";

  language.subscribe((value) => currentLang = value);

  $: shouldMeasurePage = hasValidId && publicPaths.has($page.url.pathname);
  $: copy = consentCopy[currentLang];
  $: showConsent = mounted && shouldMeasurePage && (consent === null || settingsOpen);
  $: if (mounted && shouldMeasurePage && consent === "accepted") loadGoogleTagManager();

  function loadGoogleTagManager() {
    if (document.getElementById("hostingqr-google-tag-manager")) return;

    const analyticsWindow = window as Window & { dataLayer?: Array<Record<string, unknown>> };
    analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? [];
    analyticsWindow.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.id = "hostingqr-google-tag-manager";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(googleTagManagerId)}`;
    document.head.appendChild(script);
  }

  function saveConsent(nextConsent: GoogleAnalyticsConsent) {
    const wasLoaded = Boolean(document.getElementById("hostingqr-google-tag-manager"));
    consent = nextConsent;
    settingsOpen = false;
    localStorage.setItem(googleAnalyticsConsentKey, nextConsent);

    if (nextConsent === "rejected") {
      clearGoogleAnalyticsCookies();
      if (wasLoaded) window.location.reload();
    }
  }

  onMount(() => {
    const savedConsent = localStorage.getItem(googleAnalyticsConsentKey);
    consent = savedConsent === "accepted" || savedConsent === "rejected" ? savedConsent : null;
    if (consent !== "accepted") clearGoogleAnalyticsCookies();
    mounted = true;

    const openSettings = () => settingsOpen = true;
    window.addEventListener(openAnalyticsSettingsEvent, openSettings);
    return () => window.removeEventListener(openAnalyticsSettingsEvent, openSettings);
  });
</script>

{#if showConsent}
  <section class="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-2xl rounded-2xl border border-stone-300 bg-[#fffdf8]/98 p-4 shadow-[0_18px_50px_rgba(45,53,46,0.2)] backdrop-blur sm:bottom-5 sm:p-5" aria-labelledby="analytics-consent-title">
    <div class="sm:flex sm:items-center sm:gap-5">
      <div class="min-w-0 flex-1">
        <h2 id="analytics-consent-title" class="font-[Georgia,'Times_New_Roman',serif] text-lg font-semibold text-stone-900">{copy.title}</h2>
        <p class="mt-1 text-sm leading-6 text-stone-600">{copy.text}</p>
      </div>
      <div class="mt-4 flex shrink-0 gap-2 sm:mt-0">
        <button type="button" class="min-h-11 rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100" on:click={() => saveConsent("rejected")}>{copy.reject}</button>
        <button type="button" class="min-h-11 rounded-lg bg-[#526856] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#435746]" on:click={() => saveConsent("accepted")}>{copy.accept}</button>
      </div>
    </div>
  </section>
{/if}
