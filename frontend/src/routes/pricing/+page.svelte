<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import Navigation from "$lib/components/Navigation.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { language, type LanguageCode } from "$lib/stores/language";
  import { homepageCopy } from "$lib/homepageCopy";

  type BillingCycle = "monthly" | "annual";

  type Plan = {
    id: "standard" | "plus";
    price: Record<
      BillingCycle,
      { amount: string; period: "month" | "year" | "" }
    >;
  };

  const plans: Plan[] = [
    {
      id: "standard",
      price: {
        monthly: { amount: "€7", period: "month" },
        annual: { amount: "€70", period: "year" },
      },
    },
    {
      id: "plus",
      price: {
        monthly: { amount: "€12", period: "month" },
        annual: { amount: "€120", period: "year" },
      },
    },
  ];

  let currentLang: LanguageCode = "en";
  const pricingMetaDescriptions: Record<LanguageCode, string> = {
    en: "Compare HostingQr Image Menu and Digital Menu plans with free setup and translations.",
    it: "Confronta i piani Menu con immagini e Menu digitale di HostingQr, con configurazione e traduzioni gratuite.",
    es: "Compara los planes Menú en imágenes y Menú digital de HostingQr, con configuración y traducciones gratis.",
    hr: "Usporedite HostingQr pakete za slikovni i digitalni jelovnik s besplatnim postavljanjem i prijevodima.",
  };

  language.subscribe((value) => {
    currentLang = value;
  });

  $: copy = homepageCopy[currentLang].pricing;
  $: planCopy = {
    standard: copy.plans.standard,
    plus: copy.plans.plus,
  };
  let billingCycle: BillingCycle = "monthly";

  function setBillingCycle(nextCycle: BillingCycle) {
    billingCycle = nextCycle;
  }

  function requestPlan(planId: string) {
    window.location.href = `/contact?plan=${encodeURIComponent(planId)}&billingCycle=${encodeURIComponent(billingCycle)}`;
  }
</script>

<Seo
  title={`${copy.title} - HostingQr`}
  description={pricingMetaDescriptions[currentLang]}
  path="/pricing"
/>

<div class="flex min-h-screen flex-col bg-[#f8f7f2]">
  <Navigation />

  <main class="relative flex-1 overflow-hidden px-4 pb-20 pt-28 sm:px-6 lg:px-8">
    <div
      class="pointer-events-none absolute -left-32 top-8 h-80 w-80 rounded-full bg-[#dde4d8]/55"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -right-40 top-72 h-96 w-96 rounded-full bg-[#e7ddd8]/45"
      aria-hidden="true"
    ></div>

    <section class="relative z-10 mx-auto max-w-6xl">
      <header class="mx-auto max-w-3xl text-center">
        <p class="font-[Georgia,'Times_New_Roman',serif] text-lg italic text-[#667266]">{copy.eyebrow}</p>
        <h1 class="mt-3 font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-[#292c29] sm:text-6xl">
          {copy.title}
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#626962] sm:text-base">{copy.subtitle}</p>
        <div class="mt-7">
          <div class="inline-grid w-full max-w-xs grid-cols-2 gap-1 rounded-xl border border-[#d7dbd2] bg-white/70 p-1 backdrop-blur">
            <button
              type="button"
              on:click={() => setBillingCycle("monthly")}
              aria-pressed={billingCycle === "monthly"}
              class={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${billingCycle === "monthly" ? "bg-[#526856] text-white" : "text-[#5f665f] hover:bg-white hover:text-[#292c29]"}`}
            >
              {copy.monthly}
            </button>
            <button
              type="button"
              on:click={() => setBillingCycle("annual")}
              aria-pressed={billingCycle === "annual"}
              class={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${billingCycle === "annual" ? "bg-[#526856] text-white" : "text-[#5f665f] hover:bg-white hover:text-[#292c29]"}`}
            >
              {copy.annual}
            </button>
          </div>
          <p class="mt-2 text-xs text-[#687069]">{copy.annualNote}</p>
        </div>
      </header>

      <div class="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2 md:items-stretch">
        {#each plans as plan}
          <article
            id={plan.id}
            class={`relative flex min-w-0 flex-col overflow-hidden rounded-[1.25rem] border p-6 sm:p-8 ${plan.id === "standard" ? "border-[#ddd8cd] bg-[#fffdf8]" : "border-[#c5d0c2] bg-[#e8eee4]"}`}
          >
            <div class="flex items-start justify-between gap-5">
              <h2 class="max-w-52 font-[Georgia,'Times_New_Roman',serif] text-3xl font-semibold leading-none tracking-[-0.035em] text-[#292c29] sm:text-4xl">
                {copy.badges[plan.id]}
              </h2>

              <div class="shrink-0 text-right">
                <span class="block font-[Georgia,'Times_New_Roman',serif] text-4xl font-semibold tracking-[-0.04em] text-[#303630] sm:text-5xl">
                  {plan.price[billingCycle].amount}
                </span>
                {#if plan.price[billingCycle].period}
                  <span class="mt-1 block text-xs font-medium text-[#747b74]">
                    / {plan.price[billingCycle].period === "month"
                      ? copy.periods.month
                      : copy.periods.year}
                  </span>
                {/if}
              </div>
            </div>

            <p class="mt-6 w-fit bg-[#f3dca8]/55 px-2 py-1 font-[Georgia,'Times_New_Roman',serif] text-base font-semibold leading-6 text-[#465a4a]">
              {planCopy[plan.id].included}
            </p>

            <ul class="mt-6 border-y border-[#697168]/15">
              {#each planCopy[plan.id].features as feature}
                <li class="flex gap-3 border-b border-[#697168]/15 py-3 text-sm leading-6 text-[#3f463f] last:border-b-0">
                  <span class="text-[#728073]" aria-hidden="true">—</span>
                  <span>{feature}</span>
                </li>
              {/each}
            </ul>

            <div class="mt-auto pt-8">
              <button
                type="button"
                on:click={() => requestPlan(plan.id)}
                class={`inline-flex min-h-12 w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#526856]/30 ${plan.id === "standard" ? "border border-[#bfc5bc] bg-transparent text-[#303630] hover:bg-[#f1f0ea]" : "bg-[#526856] text-white hover:bg-[#455a49]"}`}
              >
                {planCopy[plan.id].button}
              </button>
            </div>
          </article>
        {/each}
      </div>

      <aside class="mx-auto mt-10 flex max-w-5xl flex-col gap-5 border-y border-[#8c9d8e]/30 px-1 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-baseline gap-3">
          <p class="text-xs font-semibold text-[#657466]">{copy.trial.eyebrow}</p>
          <h2 class="font-[Georgia,'Times_New_Roman',serif] text-2xl font-semibold tracking-[-0.03em] text-[#292c29]">{copy.trial.title}</h2>
        </div>
        <a
          href="/contact?plan=free&billingCycle=trial"
          class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#9eaa9c] bg-white/55 px-5 py-2.5 text-sm font-semibold text-[#354337] transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#526856]/30"
        >
          {copy.trial.button}
        </a>
      </aside>
    </section>
  </main>

  <Footer />
</div>
