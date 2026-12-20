<script lang="ts">
  import { apiFetch } from "$lib/api";
  import MenuLanguageToolbar from "$lib/components/MenuLanguageToolbar.svelte";
  import { showSnackbar } from "$lib/stores/snackbar";
  import type {
    DigitalMenu,
    DigitalMenuCategory,
    DigitalMenuItem,
    ProjectLanguageVariant,
  } from "$lib/types/projects";
  import { onMount } from "svelte";

  export let projectId: string;
  export let languages: ProjectLanguageVariant[];
  export let initialTimeZone = "UTC";
  export let dirty = false;
  export let languageOptions: Array<{ code: string; name: string; flag: string }>;
  export let addingLanguage = false;
  export let removingLanguageCode = "";
  export let changingDefaultLanguageCode = "";
  export let languageFeedbackTitle = "";
  export let languageFeedbackMessage = "";
  export let languageFeedbackAction = "";
  export let onAddLanguage: (languageCode: string) => boolean | Promise<boolean>;
  export let onRemoveLanguage: (language: ProjectLanguageVariant) => void | Promise<void>;
  export let onMakeDefaultLanguage: (language: ProjectLanguageVariant) => void | Promise<void>;
  export let adminTranslationTools = false;

  type TranslationTransfer = {
    schemaVersion: 1;
    projectId: string;
    sourceLanguageCode: string;
    targetLanguageCode: string;
    instructions: string[];
    categories: Array<{
      id: string;
      sourceName: string;
      translatedName: string;
      items: Array<{
        id: string;
        sourceName: string;
        sourceDescription: string;
        translatedName: string;
        translatedDescription: string;
      }>;
    }>;
  };

  const weekdays = [
    { value: 1, short: "Mon" },
    { value: 2, short: "Tue" },
    { value: 3, short: "Wed" },
    { value: 4, short: "Thu" },
    { value: 5, short: "Fri" },
    { value: 6, short: "Sat" },
    { value: 0, short: "Sun" },
  ];
  const currencies = ["EUR", "USD", "GBP", "CHF", "CAD", "AUD"];
  const fallbackTimeZones = ["UTC", "Europe/Nicosia", "Europe/Zagreb", "Europe/Rome", "Europe/Madrid"];
  const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const intlWithSupportedValues = Intl as typeof Intl & { supportedValuesOf?: (key: "timeZone") => string[] };
  const timeZoneOptions = [...new Set([
    "UTC",
    browserTimeZone,
    ...(intlWithSupportedValues.supportedValuesOf?.("timeZone") ?? fallbackTimeZones),
  ])]
    .map((value) => ({ value, city: timeZoneCity(value) }))
    .sort((a, b) => a.city.localeCompare(b.city));

  let menu: DigitalMenu = { timeZone: initialTimeZone, timeZoneConfigured: false, currencyCode: "EUR", categories: [] };
  let baseline = JSON.stringify(menu);
  let loading = true;
  let saving = false;
  let error = "";
  let errorTitle = "";
  let errorAction = "";
  let activeLanguageCode = "en";
  let expandedCategoryId = "";
  let savedItemIds = new Set<string>();
  let loadedSuccessfully = false;
  let currentClock = new Date();
  let synchronizedLanguageCodes = "";
  let translationSourceCode = "";
  let translationTargetCode = "";

  $: sortedLanguages = [...languages].sort((a, b) => a.sortOrder - b.sortOrder);
  $: if (!sortedLanguages.some((language) => language.languageCode === activeLanguageCode)) {
    activeLanguageCode = sortedLanguages.find((language) => language.isDefault)?.languageCode ?? sortedLanguages[0]?.languageCode ?? "en";
  }
  $: activeLanguageName = sortedLanguages.find((language) => language.languageCode === activeLanguageCode)?.displayName ?? activeLanguageCode.toUpperCase();
  $: selectedTimeZoneCity = timeZoneCity(menu.timeZone);
  $: selectedTimeZoneTime = formatTimeInZone(menu.timeZone, currentClock);
  $: if (adminTranslationTools && sortedLanguages.length > 0) {
    if (!sortedLanguages.some((language) => language.languageCode === translationSourceCode)) {
      translationSourceCode = sortedLanguages.find((language) => language.isDefault)?.languageCode ?? sortedLanguages[0].languageCode;
    }
    if (!sortedLanguages.some((language) => language.languageCode === translationTargetCode) || translationTargetCode === translationSourceCode) {
      translationTargetCode = sortedLanguages.find((language) => language.languageCode === "es" && language.languageCode !== translationSourceCode)?.languageCode
        ?? sortedLanguages.find((language) => language.languageCode !== translationSourceCode)?.languageCode
        ?? "";
    }
  }
  $: if (loadedSuccessfully) {
    const languageCodes = sortedLanguages.map((language) => language.languageCode).sort().join(",");
    if (languageCodes !== synchronizedLanguageCodes) {
      const allowedCodes = new Set(sortedLanguages.map((language) => language.languageCode));
      menu = stripRemovedLanguageTranslations(menu, allowedCodes);
      baseline = JSON.stringify(stripRemovedLanguageTranslations(JSON.parse(baseline) as DigitalMenu, allowedCodes));
      synchronizedLanguageCodes = languageCodes;
    }
  }
  $: hasChanges = JSON.stringify(menu) !== baseline;
  $: dirty = hasChanges;

  onMount(() => {
    void loadMenu();
    const clockInterval = window.setInterval(() => currentClock = new Date(), 60_000);
    return () => window.clearInterval(clockInterval);
  });

  async function loadMenu() {
    loading = true;
    error = "";
    errorTitle = "";
    errorAction = "";
    loadedSuccessfully = false;
    try {
      const response = await apiFetch(`/api/projects/${projectId}/digital-menu`);
      const responseText = await response.text();
      if (!response.ok) {
        let message = response.status === 404
          ? "The Digital Menu service or project could not be found. Refresh after restarting the backend."
          : `Digital Menu could not be loaded (${response.status}).`;
        if (responseText.trim()) {
          try {
            const body = JSON.parse(responseText) as { detail?: string; message?: string };
            message = body.message ?? body.detail ?? message;
          } catch {
            // Empty or non-JSON infrastructure responses use the status-specific fallback.
          }
        }
        throw new Error(message);
      }

      if (!responseText.trim()) {
        throw new Error("The server did not return the Digital Menu details.");
      }

      let loadedMenu: DigitalMenu;
      try {
        loadedMenu = JSON.parse(responseText) as DigitalMenu;
      } catch {
        throw new Error("The server returned an unreadable Digital Menu response.");
      }

      menu = !loadedMenu.timeZoneConfigured && browserTimeZone
        ? { ...loadedMenu, timeZone: browserTimeZone }
        : loadedMenu;
      baseline = JSON.stringify(loadedMenu);
      savedItemIds = new Set(menu.categories.flatMap((category) => category.items.map((item) => item.id)));
      expandedCategoryId = menu.categories[0]?.id ?? "";
      loadedSuccessfully = true;
      synchronizedLanguageCodes = sortedLanguages.map((language) => language.languageCode).sort().join(",");
    } catch (caught) {
      errorTitle = "Digital Menu couldn't be loaded";
      error = caught instanceof Error ? caught.message : "Unable to load the digital menu right now.";
      errorAction = "Refresh the page or try again in a moment.";
    } finally {
      loading = false;
    }
  }

  function categoryName(category: DigitalMenuCategory, languageCode = activeLanguageCode) {
    return category.translations.find((translation) => translation.languageCode === languageCode)?.name ?? "";
  }

  function timeZoneCity(timeZone: string) {
    if (timeZone === "UTC") return "UTC";
    return (timeZone.split("/").at(-1) ?? timeZone).replaceAll("_", " ");
  }

  function formatTimeInZone(timeZone: string, date: Date) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return "--:--";
    }
  }

  function itemText(item: DigitalMenuItem, languageCode = activeLanguageCode) {
    return item.translations.find((translation) => translation.languageCode === languageCode) ?? { languageCode, name: "", description: "" };
  }

  function stripRemovedLanguageTranslations(source: DigitalMenu, allowedCodes: Set<string>): DigitalMenu {
    return {
      ...source,
      categories: source.categories.map((category) => ({
        ...category,
        translations: category.translations.filter((translation) => allowedCodes.has(translation.languageCode)),
        items: category.items.map((item) => ({
          ...item,
          translations: item.translations.filter((translation) => allowedCodes.has(translation.languageCode)),
        })),
      })),
    };
  }

  function updateCategoryName(categoryId: string, value: string) {
    menu = {
      ...menu,
      categories: menu.categories.map((category) => category.id === categoryId
        ? {
            ...category,
            translations: upsertCategoryTranslation(category, activeLanguageCode, value),
          }
        : category),
    };
  }

  function upsertCategoryTranslation(category: DigitalMenuCategory, languageCode: string, name: string) {
    const exists = category.translations.some((translation) => translation.languageCode === languageCode);
    return exists
      ? category.translations.map((translation) => translation.languageCode === languageCode ? { ...translation, name } : translation)
      : [...category.translations, { languageCode, name }];
  }

  function upsertItemTranslation(item: DigitalMenuItem, languageCode: string, name: string, description: string) {
    const exists = item.translations.some((translation) => translation.languageCode === languageCode);
    return exists
      ? item.translations.map((translation) => translation.languageCode === languageCode ? { ...translation, name, description } : translation)
      : [...item.translations, { languageCode, name, description }];
  }

  function updateItem(itemId: string, changes: Partial<DigitalMenuItem>) {
    menu = {
      ...menu,
      categories: menu.categories.map((category) => ({
        ...category,
        items: category.items.map((item) => item.id === itemId ? { ...item, ...changes } : item),
      })),
    };
  }

  function updateItemTranslation(item: DigitalMenuItem, field: "name" | "description", value: string) {
    const exists = item.translations.some((translation) => translation.languageCode === activeLanguageCode);
    const translations = exists
      ? item.translations.map((translation) => translation.languageCode === activeLanguageCode ? { ...translation, [field]: value } : translation)
      : [...item.translations, { languageCode: activeLanguageCode, name: field === "name" ? value : "", description: field === "description" ? value : "" }];
    updateItem(item.id, { translations });
  }

  function translationName(languageCode: string) {
    return sortedLanguages.find((language) => language.languageCode === languageCode)?.displayName ?? languageCode.toUpperCase();
  }

  function exportTranslationFile() {
    if (!translationSourceCode || !translationTargetCode || translationSourceCode === translationTargetCode) {
      showSnackbar("Add and select different source and target languages first.", "error");
      return;
    }

    const missingSourceNames = menu.categories.some((category) =>
      !categoryName(category, translationSourceCode).trim()
      || category.items.some((item) => !itemText(item, translationSourceCode).name.trim()));
    if (missingSourceNames) {
      showSnackbar(`Complete all ${translationName(translationSourceCode)} section and item names before exporting.`, "error");
      return;
    }

    const transfer: TranslationTransfer = {
      schemaVersion: 1,
      projectId,
      sourceLanguageCode: translationSourceCode,
      targetLanguageCode: translationTargetCode,
      instructions: [
        "Translate every sourceName and sourceDescription into the target language.",
        "Write translations only into translatedName and translatedDescription.",
        "Keep schemaVersion, projectId, language codes, IDs, source fields, and JSON structure unchanged.",
        "Preserve culinary meaning, proper names, dietary terms, and the original tone. Return valid JSON only.",
      ],
      categories: menu.categories.map((category) => ({
        id: category.id,
        sourceName: categoryName(category, translationSourceCode),
        translatedName: categoryName(category, translationTargetCode),
        items: category.items.map((item) => ({
          id: item.id,
          sourceName: itemText(item, translationSourceCode).name,
          sourceDescription: itemText(item, translationSourceCode).description,
          translatedName: itemText(item, translationTargetCode).name,
          translatedDescription: itemText(item, translationTargetCode).description,
        })),
      })),
    };

    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(transfer, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `digital-menu-${projectId}-${translationSourceCode}-to-${translationTargetCode}.json`;
    link.click();
    URL.revokeObjectURL(blobUrl);
    showSnackbar("Translation file exported.", "success");
  }

  async function importTranslationFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    try {
      if (file.size > 2_000_000) {
        throw new Error("Translation files must be smaller than 2 MB.");
      }

      const parsed: unknown = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("The translation file must contain a JSON object.");
      }

      const transfer = parsed as Partial<TranslationTransfer>;
      if (transfer.schemaVersion !== 1 || transfer.projectId !== projectId) {
        throw new Error("This translation file belongs to a different project or format version.");
      }
      if (typeof transfer.sourceLanguageCode !== "string" || typeof transfer.targetLanguageCode !== "string"
        || transfer.sourceLanguageCode === transfer.targetLanguageCode
        || !sortedLanguages.some((language) => language.languageCode === transfer.sourceLanguageCode)
        || !sortedLanguages.some((language) => language.languageCode === transfer.targetLanguageCode)) {
        throw new Error("The translation file must use two languages currently added to this menu.");
      }
      if (!Array.isArray(transfer.categories) || transfer.categories.length !== menu.categories.length) {
        throw new Error("The translation file does not contain the current set of menu sections.");
      }

      const importedCategories = new Map<string, TranslationTransfer["categories"][number]>();
      for (const importedCategory of transfer.categories) {
        if (!importedCategory || typeof importedCategory.id !== "string" || importedCategories.has(importedCategory.id)
          || typeof importedCategory.sourceName !== "string" || typeof importedCategory.translatedName !== "string"
          || !Array.isArray(importedCategory.items)) {
          throw new Error("The translation file contains an invalid or duplicate menu section.");
        }

        const currentCategory = menu.categories.find((category) => category.id === importedCategory.id);
        if (!currentCategory || importedCategory.sourceName !== categoryName(currentCategory, transfer.sourceLanguageCode)
          || importedCategory.items.length !== currentCategory.items.length) {
          throw new Error("The menu changed after this translation file was exported. Export a new file and try again.");
        }
        if (!importedCategory.translatedName.trim()) {
          throw new Error(`The section “${importedCategory.sourceName}” is missing its translation.`);
        }

        const importedItemIds = new Set<string>();
        for (const importedItem of importedCategory.items) {
          if (!importedItem || typeof importedItem.id !== "string" || importedItemIds.has(importedItem.id)
            || typeof importedItem.sourceName !== "string" || typeof importedItem.sourceDescription !== "string"
            || typeof importedItem.translatedName !== "string" || typeof importedItem.translatedDescription !== "string") {
            throw new Error("The translation file contains an invalid or duplicate menu item.");
          }

          const currentItem = currentCategory.items.find((item) => item.id === importedItem.id);
          const currentSource = currentItem ? itemText(currentItem, transfer.sourceLanguageCode) : null;
          if (!currentItem || importedItem.sourceName !== currentSource?.name || importedItem.sourceDescription !== currentSource?.description) {
            throw new Error("The menu changed after this translation file was exported. Export a new file and try again.");
          }
          if (!importedItem.translatedName.trim()) {
            throw new Error(`The item “${importedItem.sourceName}” is missing its translation.`);
          }
          importedItemIds.add(importedItem.id);
        }

        importedCategories.set(importedCategory.id, importedCategory);
      }

      menu = {
        ...menu,
        categories: menu.categories.map((category) => {
          const importedCategory = importedCategories.get(category.id)!;
          const importedItems = new Map(importedCategory.items.map((item) => [item.id, item]));
          return {
            ...category,
            translations: upsertCategoryTranslation(category, transfer.targetLanguageCode!, importedCategory.translatedName.trim()),
            items: category.items.map((item) => {
              const importedItem = importedItems.get(item.id)!;
              return {
                ...item,
                translations: upsertItemTranslation(
                  item,
                  transfer.targetLanguageCode!,
                  importedItem.translatedName.trim(),
                  importedItem.translatedDescription.trim(),
                ),
              };
            }),
          };
        }),
      };
      translationSourceCode = transfer.sourceLanguageCode;
      translationTargetCode = transfer.targetLanguageCode;
      activeLanguageCode = transfer.targetLanguageCode;
      showSnackbar(`${translationName(transfer.targetLanguageCode)} translations imported. Review and save the menu.`, "success");
    } catch (caught) {
      showSnackbar(caught instanceof Error ? caught.message : "The translation file could not be imported.", "error");
    }
  }

  function addCategory() {
    if (!loadedSuccessfully) return;
    const id = crypto.randomUUID();
    const defaultLanguage = sortedLanguages.find((language) => language.isDefault)?.languageCode ?? activeLanguageCode;
    menu = {
      ...menu,
      categories: [...menu.categories, {
        id,
        sortOrder: menu.categories.length,
        translations: [{ languageCode: defaultLanguage, name: "New section" }],
        schedules: [],
        items: [],
      }],
    };
    activeLanguageCode = defaultLanguage;
    expandedCategoryId = id;
  }

  function removeCategory(categoryId: string) {
    if (!window.confirm("Remove this section and all of its items?")) {
      return;
    }

    menu = { ...menu, categories: menu.categories.filter((category) => category.id !== categoryId) };
  }

  function addItem(categoryId: string) {
    const defaultLanguage = sortedLanguages.find((language) => language.isDefault)?.languageCode ?? activeLanguageCode;
    menu = {
      ...menu,
      categories: menu.categories.map((category) => category.id === categoryId
        ? {
            ...category,
            items: [...category.items, {
              id: crypto.randomUUID(),
              priceText: "",
              isOutOfStock: false,
              sortOrder: category.items.length,
              translations: [{ languageCode: defaultLanguage, name: "New item", description: "" }],
            }],
          }
        : category),
    };
    activeLanguageCode = defaultLanguage;
  }

  function removeItem(categoryId: string, itemId: string) {
    menu = {
      ...menu,
      categories: menu.categories.map((category) => category.id === categoryId
        ? { ...category, items: category.items.filter((item) => item.id !== itemId) }
        : category),
    };
  }

  function moveCategory(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= menu.categories.length) return;
    const categories = [...menu.categories];
    [categories[index], categories[nextIndex]] = [categories[nextIndex], categories[index]];
    menu = { ...menu, categories: categories.map((category, sortOrder) => ({ ...category, sortOrder })) };
  }

  function moveItem(categoryId: string, index: number, direction: -1 | 1) {
    menu = {
      ...menu,
      categories: menu.categories.map((category) => {
        if (category.id !== categoryId) return category;
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= category.items.length) return category;
        const items = [...category.items];
        [items[index], items[nextIndex]] = [items[nextIndex], items[index]];
        return { ...category, items: items.map((item, sortOrder) => ({ ...item, sortOrder })) };
      }),
    };
  }

  function setScheduleEnabled(category: DigitalMenuCategory, enabled: boolean) {
    const schedules = enabled
      ? weekdays.map((day) => ({ dayOfWeek: day.value, startsAt: "07:00", endsAt: "12:00" }))
      : [];
    updateCategorySchedules(category.id, schedules);
  }

  function setScheduleDay(category: DigitalMenuCategory, dayOfWeek: number, enabled: boolean) {
    const template = category.schedules[0] ?? { startsAt: "07:00", endsAt: "12:00" };
    const schedules = enabled
      ? [...category.schedules, { dayOfWeek, startsAt: template.startsAt, endsAt: template.endsAt }]
      : category.schedules.filter((schedule) => schedule.dayOfWeek !== dayOfWeek);
    updateCategorySchedules(category.id, schedules.sort((a, b) => a.dayOfWeek - b.dayOfWeek));
  }

  function setScheduleTime(category: DigitalMenuCategory, field: "startsAt" | "endsAt", value: string) {
    updateCategorySchedules(category.id, category.schedules.map((schedule) => ({ ...schedule, [field]: value })));
  }

  function updateCategorySchedules(categoryId: string, schedules: DigitalMenuCategory["schedules"]) {
    menu = { ...menu, categories: menu.categories.map((category) => category.id === categoryId ? { ...category, schedules } : category) };
  }

  async function toggleAvailability(item: DigitalMenuItem) {
    const nextValue = !item.isOutOfStock;
    updateItem(item.id, { isOutOfStock: nextValue });
    if (!savedItemIds.has(item.id)) return;

    try {
      const response = await apiFetch(`/api/projects/${projectId}/digital-menu/items/${item.id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isOutOfStock: nextValue }),
      });
      if (!response.ok) throw new Error();

      const saved = JSON.parse(baseline) as DigitalMenu;
      saved.categories.forEach((category) => category.items.forEach((savedItem) => {
        if (savedItem.id === item.id) savedItem.isOutOfStock = nextValue;
      }));
      baseline = JSON.stringify(saved);
      showSnackbar(nextValue ? "Item marked out of stock." : "Item is available again.", "success");
    } catch {
      updateItem(item.id, { isOutOfStock: item.isOutOfStock });
      showSnackbar("Unable to update item availability.", "error");
    }
  }

  async function saveMenu() {
    if (!loadedSuccessfully) return;
    saving = true;
    error = "";
    errorTitle = "";
    errorAction = "";
    try {
      const response = await apiFetch(`/api/projects/${projectId}/digital-menu`, {
        method: "PUT",
        body: JSON.stringify(menu),
      });
      const responseText = await response.text();
      if (!response.ok) {
        let message = "Unable to save the Digital Menu.";
        if (responseText.trim()) {
          try {
            const body = JSON.parse(responseText) as { detail?: string; message?: string };
            message = body.message ?? body.detail ?? message;
          } catch {
            // Empty or non-JSON infrastructure responses use the friendly fallback.
          }
        }
        throw new Error(message);
      }

      if (!responseText.trim()) {
        errorAction = "Refresh the page before saving again so changes are not submitted twice.";
        throw new Error("The server accepted the menu but did not return confirmation.");
      }

      try {
        menu = JSON.parse(responseText) as DigitalMenu;
      } catch {
        errorAction = "Refresh the page before saving again so changes are not submitted twice.";
        throw new Error("The server returned an unreadable save confirmation.");
      }

      baseline = JSON.stringify(menu);
      savedItemIds = new Set(menu.categories.flatMap((category) => category.items.map((item) => item.id)));
      showSnackbar("Digital menu saved.", "success");
    } catch (caught) {
      errorTitle = "Menu changes weren't saved";
      error = caught instanceof Error ? caught.message : "Unable to save the digital menu.";
      errorAction ||= "Your edits are still in the editor. Review the message and try again.";
    } finally {
      saving = false;
    }
  }
</script>

<section class="rounded-[1.25rem] border border-stone-200 bg-stone-50/70 p-3 shadow-sm sm:p-5">
  {#if loading}
    <div class="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-600">Loading digital menu...</div>
  {:else if !loadedSuccessfully}
    <div class="flex gap-3 rounded-2xl border border-[rgba(165,93,79,0.18)] bg-[rgba(249,238,234,0.78)] p-5 text-[color:var(--error-strong)]" role="alert">
      <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/80 text-sm font-bold" aria-hidden="true">!</span>
      <div>
        <p class="font-semibold">{errorTitle || "Digital Menu couldn't be loaded"}</p>
        <p class="mt-1 text-sm leading-6 text-stone-700">{error || "Unable to load the Digital Menu right now."}</p>
        {#if errorAction}<p class="mt-1 text-xs font-medium leading-5 text-stone-600">{errorAction}</p>{/if}
        <button type="button" class="mt-3 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white" on:click={loadMenu}>Try again</button>
      </div>
    </div>
  {:else}
    <div class="grid gap-2 sm:grid-cols-2">
      <label class="block rounded-2xl border border-stone-200 bg-white p-3">
        <span class="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">Currency</span>
        <select bind:value={menu.currencyCode} class="mt-2 block w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-400">
          {#each currencies as currency}
            <option value={currency}>{currency}</option>
          {/each}
        </select>
      </label>
      <label class="block rounded-2xl border border-stone-200 bg-white p-3">
        <span class="flex items-center justify-between gap-3">
          <span class="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">Restaurant timezone</span>
          <span class="text-xs font-medium text-stone-600">{selectedTimeZoneCity} · {selectedTimeZoneTime}</span>
        </span>
        <select bind:value={menu.timeZone} class="mt-2 block w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-400">
          {#each timeZoneOptions as option}
            <option value={option.value}>{option.city} · {option.value}</option>
          {/each}
        </select>
      </label>
    </div>

    <div class="mt-3">
      <MenuLanguageToolbar
        languages={sortedLanguages}
        bind:activeLanguageCode
        options={languageOptions}
        adding={addingLanguage}
        {removingLanguageCode}
        {changingDefaultLanguageCode}
        feedbackTitle={languageFeedbackTitle}
        feedbackMessage={languageFeedbackMessage}
        feedbackAction={languageFeedbackAction}
        onAdd={onAddLanguage}
        onRemove={onRemoveLanguage}
        onMakeDefault={onMakeDefaultLanguage}
      />
    </div>

    {#if adminTranslationTools}
      <div class="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white p-4">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-stone-900">Manual translation transfer</p>
            <p class="mt-1 max-w-2xl text-xs leading-5 text-stone-500">Admin only. Export menu text, translate the JSON with your local AI subscription, then import it as unsaved changes.</p>
          </div>
          <span class="rounded-full bg-stone-900 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-white">Admin</span>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <label class="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
            Source language
            <select bind:value={translationSourceCode} class="mt-1.5 block w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm normal-case tracking-normal text-stone-900 outline-none focus:border-stone-400">
              {#each sortedLanguages as language}
                <option value={language.languageCode}>{language.displayName}</option>
              {/each}
            </select>
          </label>
          <label class="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
            Target language
            <select bind:value={translationTargetCode} class="mt-1.5 block w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm normal-case tracking-normal text-stone-900 outline-none focus:border-stone-400" disabled={sortedLanguages.length < 2}>
              {#each sortedLanguages.filter((language) => language.languageCode !== translationSourceCode) as language}
                <option value={language.languageCode}>{language.displayName}</option>
              {/each}
            </select>
          </label>
        </div>

        {#if sortedLanguages.length < 2}
          <p class="mt-3 text-xs leading-5 text-stone-500">Add Spanish or another target language above before exporting.</p>
        {/if}

        <div class="mt-4 flex flex-col gap-2 sm:flex-row">
          <button type="button" class="btn-secondary text-sm" on:click={exportTranslationFile} disabled={!translationTargetCode}>Export translation JSON</button>
          <label class={`btn-secondary cursor-pointer text-center text-sm ${translationTargetCode ? "" : "pointer-events-none opacity-40"}`}>
            Import translated JSON
            <input type="file" accept="application/json,.json" class="hidden" on:change={importTranslationFile} disabled={!translationTargetCode} />
          </label>
        </div>
      </div>
    {/if}

    <div class="mt-4 flex items-center justify-between gap-3">
      <h2 class="text-lg font-semibold text-stone-900">Menu sections</h2>
      <button type="button" class="inline-flex min-h-11 items-center rounded-full bg-stone-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-stone-800" on:click={addCategory}>+ Section</button>
    </div>

    {#if error}
      <div class="mt-4 flex gap-3 rounded-2xl border border-[rgba(165,93,79,0.18)] bg-[rgba(249,238,234,0.78)] px-4 py-3.5 text-[color:var(--error-strong)]" role="alert" aria-live="assertive">
        <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 text-sm font-bold" aria-hidden="true">!</span>
        <div>
          <p class="text-sm font-semibold">{errorTitle || "Digital Menu needs attention"}</p>
          <p class="mt-1 text-sm leading-6 text-stone-700">{error}</p>
          {#if errorAction}<p class="mt-1 text-xs font-medium leading-5 text-stone-600">{errorAction}</p>{/if}
        </div>
      </div>
    {/if}

    {#if menu.categories.length === 0}
      <button type="button" on:click={addCategory} class="mt-5 w-full rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-center text-sm text-stone-600 transition-colors hover:border-stone-400">
        Your menu has no sections yet. Add the first one.
      </button>
    {:else}
      <div class="mt-4 space-y-3">
        {#each menu.categories as category, categoryIndex}
          <article class="overflow-hidden rounded-[1.35rem] border border-stone-200 bg-white shadow-sm">
            <div class="flex items-center gap-2 p-3 sm:p-4">
              <button type="button" class="min-w-0 flex-1 text-left" on:click={() => expandedCategoryId = expandedCategoryId === category.id ? "" : category.id}>
                <span class="flex min-w-0 flex-wrap items-center gap-2">
                  <span class="truncate text-lg font-semibold text-stone-900">{categoryName(category) || `Add ${activeLanguageName} section name`}</span>
                  {#if !categoryName(category).trim()}
                    <span class="rounded-full bg-stone-200 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-stone-600">Missing translation</span>
                  {/if}
                </span>
                <span class="mt-1 block text-xs text-stone-500">{category.items.length} {category.items.length === 1 ? "item" : "items"}{category.schedules.length ? " · Timed" : " · Always visible"}</span>
              </button>
              <button type="button" class="h-10 w-10 rounded-full border border-stone-200 text-stone-600 disabled:opacity-30" on:click={() => moveCategory(categoryIndex, -1)} disabled={categoryIndex === 0} aria-label="Move section up">↑</button>
              <button type="button" class="h-10 w-10 rounded-full border border-stone-200 text-stone-600 disabled:opacity-30" on:click={() => moveCategory(categoryIndex, 1)} disabled={categoryIndex === menu.categories.length - 1} aria-label="Move section down">↓</button>
              <button type="button" class="h-10 w-10 rounded-full border border-red-100 text-red-600" on:click={() => removeCategory(category.id)} aria-label="Remove section">×</button>
            </div>

            {#if expandedCategoryId === category.id}
              <div class="border-t border-stone-100 bg-stone-50/60 p-3 sm:p-5">
                {#key `${category.id}:${activeLanguageCode}`}
                  <label class="block">
                    <span class="flex flex-wrap items-center justify-between gap-2">
                      <span class="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Section name · {activeLanguageName}</span>
                      {#if !categoryName(category).trim()}
                        <span class="text-xs font-medium text-stone-500">Missing translation</span>
                      {/if}
                    </span>
                    <input value={categoryName(category)} on:input={(event) => updateCategoryName(category.id, event.currentTarget.value)} class="mt-2 block w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-stone-400" placeholder={`Add ${activeLanguageName} section name`} />
                  </label>
                {/key}

                <div class="mt-4 rounded-xl border border-stone-200 bg-white p-4">
                  <label class="flex items-center justify-between gap-4">
                    <span><span class="block text-sm font-semibold text-stone-900">Timed section</span><span class="mt-1 block text-xs text-stone-500">Only show this section during serving hours.</span></span>
                    <input type="checkbox" checked={category.schedules.length > 0} on:change={(event) => setScheduleEnabled(category, event.currentTarget.checked)} class="h-5 w-5 accent-stone-700" />
                  </label>
                  {#if category.schedules.length > 0}
                    <div class="mt-4 flex flex-wrap gap-2">
                      {#each weekdays as day}
                        <label class={`cursor-pointer rounded-full border px-3 py-2 text-xs font-medium ${category.schedules.some((schedule) => schedule.dayOfWeek === day.value) ? "border-stone-400 bg-stone-200 text-stone-900" : "border-stone-200 text-stone-500"}`}>
                          <input type="checkbox" class="sr-only" checked={category.schedules.some((schedule) => schedule.dayOfWeek === day.value)} on:change={(event) => setScheduleDay(category, day.value, event.currentTarget.checked)} />{day.short}
                        </label>
                      {/each}
                    </div>
                    <div class="mt-3 grid grid-cols-2 gap-3">
                      <label class="text-xs font-medium text-stone-600">From<input type="time" value={category.schedules[0]?.startsAt ?? "07:00"} on:input={(event) => setScheduleTime(category, "startsAt", event.currentTarget.value)} class="mt-1 block w-full rounded-xl border border-stone-200 px-3 py-2 text-sm" /></label>
                      <label class="text-xs font-medium text-stone-600">Until<input type="time" value={category.schedules[0]?.endsAt ?? "12:00"} on:input={(event) => setScheduleTime(category, "endsAt", event.currentTarget.value)} class="mt-1 block w-full rounded-xl border border-stone-200 px-3 py-2 text-sm" /></label>
                    </div>
                  {/if}
                </div>

                <div class="mt-4 space-y-3">
                  {#each category.items as item, itemIndex}
                    {@const translation = itemText(item)}
                    <div class={`rounded-xl border bg-white p-3 ${item.isOutOfStock ? "border-amber-200" : "border-stone-200"}`}>
                      <div class="grid gap-3 sm:grid-cols-[1fr_8rem]">
                        <input value={translation.name} on:input={(event) => updateItemTranslation(item, "name", event.currentTarget.value)} class="min-w-0 rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-stone-400" placeholder={`Item name · ${activeLanguageCode.toUpperCase()}`} />
                        <input value={item.priceText} on:input={(event) => updateItem(item.id, { priceText: event.currentTarget.value })} inputmode="decimal" class="rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-stone-400" placeholder={`8.50 ${menu.currencyCode}`} />
                      </div>
                      <textarea value={translation.description} on:input={(event) => updateItemTranslation(item, "description", event.currentTarget.value)} rows="2" class="mt-3 block w-full resize-none rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-stone-400" placeholder={`Description · ${activeLanguageCode.toUpperCase()}`}></textarea>
                      <div class="mt-3 flex flex-wrap items-center gap-2">
                        <button type="button" on:click={() => toggleAvailability(item)} class={`min-h-10 rounded-full border px-4 text-xs font-semibold ${item.isOutOfStock ? "border-stone-300 bg-stone-200 text-stone-700" : "border-[rgba(140,157,142,0.28)] bg-[rgba(220,228,216,0.72)] text-stone-800"}`}>{item.isOutOfStock ? "Hidden · out of stock" : "Available"}</button>
                        <div class="ml-auto flex gap-2">
                          <button type="button" class="h-10 w-10 rounded-full border border-stone-200 disabled:opacity-30" on:click={() => moveItem(category.id, itemIndex, -1)} disabled={itemIndex === 0} aria-label="Move item up">↑</button>
                          <button type="button" class="h-10 w-10 rounded-full border border-stone-200 disabled:opacity-30" on:click={() => moveItem(category.id, itemIndex, 1)} disabled={itemIndex === category.items.length - 1} aria-label="Move item down">↓</button>
                          <button type="button" class="h-10 w-10 rounded-full border border-red-100 text-red-600" on:click={() => removeItem(category.id, item.id)} aria-label="Remove item">×</button>
                        </div>
                      </div>
                    </div>
                  {/each}
                </div>
                <button type="button" class="mt-4 w-full rounded-xl border border-dashed border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 hover:border-stone-400" on:click={() => addItem(category.id)}>+ Add item</button>
              </div>
            {/if}
          </article>
        {/each}
      </div>
    {/if}

    {#if hasChanges}
      <div class="sticky bottom-2 z-10 mt-4 flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/95 p-2.5 shadow-[0_12px_32px_rgba(45,53,46,0.14)] backdrop-blur">
        <p class="min-w-0 px-1 text-xs text-stone-600 sm:text-sm">Unsaved changes</p>
        <button type="button" class="btn-primary shrink-0 text-sm" on:click={saveMenu} disabled={saving}>{saving ? "Saving..." : "Save menu"}</button>
      </div>
    {/if}
  {/if}
</section>
