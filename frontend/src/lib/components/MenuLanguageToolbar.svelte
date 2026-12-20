<script lang="ts">
  import type { ProjectLanguageVariant } from "$lib/types/projects";

  export let languages: ProjectLanguageVariant[];
  export let activeLanguageCode: string;
  export let options: Array<{ code: string; name: string; flag: string }>;
  export let adding = false;
  export let removingLanguageCode = "";
  export let changingDefaultLanguageCode = "";
  export let feedbackTitle = "";
  export let feedbackMessage = "";
  export let feedbackAction = "";
  export let onAdd: (languageCode: string) => boolean | Promise<boolean>;
  export let onRemove: (language: ProjectLanguageVariant) => void | Promise<void>;
  export let onMakeDefault: (language: ProjectLanguageVariant) => void | Promise<void>;

  let dropdownOpen = false;

  $: sortedLanguages = [...languages].sort((a, b) => a.sortOrder - b.sortOrder);
  $: availableOptions = options.filter((option) => !languages.some((language) => language.languageCode === option.code));
  $: mutationBusy = adding || Boolean(removingLanguageCode) || Boolean(changingDefaultLanguageCode);

  function languageMeta(languageCode: string) {
    return options.find((option) => option.code === languageCode) ?? {
      code: languageCode,
      name: languageCode.toUpperCase(),
      flag: "🌐",
    };
  }

  async function addLanguage(languageCode: string) {
    dropdownOpen = false;
    const added = await onAdd(languageCode);
    if (added) {
      activeLanguageCode = languageCode;
    }
  }
</script>

<div class="border-b border-stone-200 py-3">
  <div class="flex items-center gap-2">
    <div class="min-w-0 flex-1 overflow-x-auto pb-1">
      <div class="flex min-w-max items-center gap-2" role="tablist" aria-label="Menu language">
        {#each sortedLanguages as language}
          {@const meta = languageMeta(language.languageCode)}
          <div class={`flex items-center border-b-2 transition-colors ${activeLanguageCode === language.languageCode ? "border-stone-900 text-stone-900" : "border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-800"}`}>
            <button type="button" role="tab" aria-selected={activeLanguageCode === language.languageCode} on:click={() => activeLanguageCode = language.languageCode} class="flex min-h-11 items-center gap-2 px-2 text-sm font-medium">
              <span>{meta.flag}</span>
              <span>{language.displayName}</span>
              {#if language.isDefault}<span class="text-[0.65rem] text-stone-400">Default</span>{/if}
            </button>
            {#if !language.isDefault}
              <button type="button" on:click={() => onMakeDefault(language)} disabled={mutationBusy} class="flex h-10 w-10 items-center justify-center rounded-lg text-sm text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label={`Make ${language.displayName} the default language`} title="Make default">
                {changingDefaultLanguageCode === language.languageCode ? "…" : "☆"}
              </button>
              <button type="button" on:click={() => onRemove(language)} disabled={mutationBusy} class="flex h-10 w-10 items-center justify-center rounded-lg text-base text-stone-400 hover:bg-red-50 hover:text-red-700" aria-label={`Remove ${language.displayName}`}>
                {removingLanguageCode === language.languageCode ? "…" : "×"}
              </button>
            {/if}
          </div>
        {/each}
      </div>
    </div>

    <div class="relative shrink-0">
      <button type="button" on:click={() => dropdownOpen = !dropdownOpen} disabled={mutationBusy || availableOptions.length === 0} class="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-300 bg-white text-xl leading-none text-stone-700 transition-colors hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-300 disabled:opacity-40" aria-label="Add menu language" aria-expanded={dropdownOpen}>+</button>
      {#if dropdownOpen}
        <div class="absolute right-0 z-30 mt-2 max-h-64 min-w-52 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1.5 shadow-[0_12px_30px_rgba(45,53,46,0.14)]">
          {#each availableOptions as option}
            <button type="button" on:click={() => addLanguage(option.code)} class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-stone-700 hover:bg-stone-100">
              <span>{option.flag}</span><span>{option.name}</span>
            </button>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  {#if feedbackMessage}
    <div class="mt-3 flex gap-3 rounded-xl border border-[rgba(165,93,79,0.18)] bg-[rgba(249,238,234,0.78)] px-4 py-3.5 text-[color:var(--error-strong)]" role="alert" aria-live="assertive">
      <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 text-sm font-bold" aria-hidden="true">!</span>
      <div class="min-w-0">
        <p class="text-sm font-semibold">{feedbackTitle}</p>
        <p class="mt-1 text-sm leading-6 text-stone-700">{feedbackMessage}</p>
        {#if feedbackAction}
          <p class="mt-1 text-xs font-medium leading-5 text-stone-600">{feedbackAction}</p>
        {/if}
      </div>
    </div>
  {/if}
</div>
