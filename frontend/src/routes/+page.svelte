<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import Navigation from "$lib/components/Navigation.svelte";
  import ProductJourney from "$lib/components/ProductJourney.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import WhyHostingQr from "$lib/components/WhyHostingQr.svelte";
  import WhoAreWe from "$lib/components/WhoAreWe.svelte";
  import { siteUrl } from "$lib/config";
  import { language, languages, type LanguageCode } from "$lib/stores/language";
  import { onMount } from "svelte";

  onMount(() => {
    const requestedLanguage = new URLSearchParams(window.location.search).get(
      "l",
    );
    const selectedLanguage = languages.find(
      ({ code }) => code === requestedLanguage?.toLowerCase(),
    );

    language.set((selectedLanguage?.code ?? "en") as LanguageCode);
  });

  const title = "HostingQr - QR Code Menu and File Hosting";
  const description =
    "Create a hosted page for menus, images, and documents, share it with a QR code, and update the content without reprinting.";
  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "HostingQr",
        legalName: "Svarog d.o.o.",
        url: siteUrl,
        email: "support@hostingqr.com",
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "HostingQr",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#software`,
        name: "HostingQr",
        url: siteUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description,
        provider: { "@id": `${siteUrl}/#organization` },
      },
    ],
  }).replace(/</g, "\\u003c");
</script>

<Seo {title} {description} path="/" />

<svelte:head>
  {@html `<script type="application/ld+json">${structuredData}</script>`}
</svelte:head>

<div class="flex min-h-screen flex-col">
  <Navigation />
  <main class="flex-1">
    <ProductJourney />
    <WhyHostingQr />
    <WhoAreWe />
  </main>
  <Footer />
</div>
