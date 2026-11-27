<script lang="ts">
  import { apiFetch } from "$lib/api";
  import Navigation from "$lib/components/Navigation.svelte";
  import { auth, refreshSession, startGoogleSignIn } from "$lib/stores/auth";
  import type { AccountSummary, Invoice } from "$lib/types/admin";
  import type { MenuType } from "$lib/types/projects";
  import { onMount } from "svelte";

  let summary: AccountSummary | null = null;
  let invoices: Invoice[] = [];
  let loading = true;
  let error = "";

  onMount(async () => {
    await refreshSession();
    if ($auth.status !== "authenticated") {
      loading = false;
      return;
    }

    try {
      const [summaryResponse, invoicesResponse] = await Promise.all([
        apiFetch("/api/billing/account-summary"),
        apiFetch("/api/invoices"),
      ]);
      if (!summaryResponse.ok || !invoicesResponse.ok) throw new Error();
      summary = (await summaryResponse.json()) as AccountSummary;
      invoices = (await invoicesResponse.json()) as Invoice[];
    } catch {
      error = "Unable to load your account details right now.";
    } finally {
      loading = false;
    }
  });

  function formatDate(value: string | null | undefined) {
    return value ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(`${value.slice(0, 10)}T00:00:00`)) : "Not set";
  }

  function formatMenuTypes(types: Partial<Record<MenuType, number>> | undefined) {
    if (!types) return "No menus";
    const labels = [types.image ? `${types.image} Image Menu${types.image === 1 ? "" : "s"}` : "", types.digital ? `${types.digital} Digital Menu${types.digital === 1 ? "" : "s"}` : ""].filter(Boolean);
    return labels.length ? labels.join(", ") : "No menus";
  }

  async function downloadInvoice(invoice: Invoice) {
    error = "";
    try {
      const response = await apiFetch(`/api/invoices/${invoice.id}/download`);
      if (!response.ok) throw new Error();
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = invoice.originalFileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      error = "This invoice could not be downloaded.";
    }
  }
</script>

<svelte:head><title>Account & billing - HostingQr</title><meta name="robots" content="noindex, nofollow" /></svelte:head>
<Navigation />

<div class="min-h-screen bg-[rgba(243,244,246,0.98)] px-4 pb-12 pt-24 sm:px-6 sm:pt-28 lg:px-8">
  <main class="mx-auto max-w-5xl">
    <div class="mb-5 max-w-2xl sm:mb-7">
      <h1 class="text-3xl font-semibold tracking-tight text-stone-900 sm:text-5xl">Account & billing</h1>
      <p class="mt-2 text-sm leading-6 text-stone-600 sm:text-base">Your account, service, and invoices.</p>
    </div>

    {#if $auth.status === "anonymous"}
      <section class="rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm sm:p-10"><h2 class="text-2xl font-semibold">Sign in required</h2><p class="mt-3 text-sm text-stone-600">Sign in to view your account and invoices.</p><button type="button" class="btn-primary mt-6" on:click={() => startGoogleSignIn()}>Sign in</button></section>
    {:else if loading || $auth.status === "loading"}
      <section class="rounded-[2rem] border border-stone-200 bg-white p-8 text-stone-600 shadow-sm">Loading account settings...</section>
    {:else if $auth.status === "authenticated"}
      {#if error}<p class="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>{/if}
      <div class="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <section class="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <p class="text-xs uppercase tracking-[0.2em] text-stone-500">Account details</p>
          <div class="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
            <div><p class="text-xs text-stone-500">Name</p><p class="mt-1 font-semibold">{$auth.user.displayName}</p></div>
            <div><p class="text-xs text-stone-500">Joined</p><p class="mt-1 font-semibold">{formatDate(summary?.joinedAt)}</p></div>
            <div class="col-span-2"><p class="text-xs text-stone-500">Email</p><p class="mt-1 break-all font-semibold">{$auth.user.email}</p></div>
          </div>
        </section>

        <section class="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div class="flex items-start justify-between gap-3"><div><p class="text-xs uppercase tracking-[0.2em] text-stone-500">Your service</p><h2 class="mt-2 text-xl font-semibold sm:text-2xl">{formatMenuTypes(summary?.menuTypes)}</h2></div><span class={`rounded-full border px-3 py-1 text-xs font-medium ${summary?.billingActive ? "border-green-200 bg-green-50 text-green-800" : "border-stone-200 bg-stone-100 text-stone-600"}`}>{summary?.billingActive === true ? "Active" : summary?.billingActive === false ? "Inactive" : "Not set"}</span></div>
          <div class="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div><p class="text-[0.65rem] uppercase tracking-wider text-stone-500">Plan</p><p class="mt-1 text-sm font-semibold capitalize">{summary?.billingCycle ?? "Not set"}</p></div>
            <div><p class="text-[0.65rem] uppercase tracking-wider text-stone-500">Last invoice</p><p class="mt-1 text-sm font-semibold">{formatDate(summary?.lastInvoiceDate)}</p></div>
            <div><p class="text-[0.65rem] uppercase tracking-wider text-stone-500">Next invoice</p><p class="mt-1 text-sm font-semibold">{formatDate(summary?.nextInvoiceDate)}</p></div>
          </div>
        </section>
      </div>

      <section class="mt-4 rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 class="text-xl font-semibold">Invoices</h2>
        {#if invoices.length === 0}<div class="mt-4 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-5 py-6 text-center text-sm text-stone-600">No invoices yet.</div>{:else}<div class="mt-4 divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200">{#each invoices as invoice}<div class="flex items-center justify-between gap-3 p-4"><div class="min-w-0"><p class="truncate text-sm font-semibold">{invoice.originalFileName}</p><p class="mt-1 text-xs text-stone-500">{formatDate(invoice.invoiceDate)}</p></div><button type="button" class="btn-secondary shrink-0 text-sm" on:click={() => downloadInvoice(invoice)}>Download</button></div>{/each}</div>{/if}
      </section>
    {/if}
  </main>
</div>
