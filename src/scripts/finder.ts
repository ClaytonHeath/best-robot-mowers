import {
  BUDGET_SLIDER_MAX,
  CLOSEST_LIMIT,
  MAX_BUDGET,
  MAX_LAWN_ACRES,
  NEAR_LIMIT,
  SLOPE_PRESETS,
  SQFT_PER_ACRE,
  paramsFromState,
  priceLabel,
  queryFromState,
  rankFinder,
  resultSummary,
  roundAcres,
  stateFromParams,
  type FinderListing,
  type FinderNav,
  type FinderState,
  type ScoredListing,
  type SizeUnit,
  type SlopeId,
} from "../lib/finder";

function slopeId(value: string | null): SlopeId | null {
  return SLOPE_PRESETS.some((preset) => preset.id === value) ? (value as SlopeId) : null;
}

function navId(value: string | null): FinderNav | null {
  if (value === "rtk" || value === "vision" || value === "lidar") return value;
  return null;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function required<T extends Element>(element: T | null): T {
  if (!element) throw new Error("Finder markup is missing a control.");
  return element;
}

export function mountFinder(): void {
  const form = document.querySelector<HTMLFormElement>("#finder-form");
  const dataEl = document.querySelector<HTMLScriptElement>("#finder-data");
  const statusEl = document.querySelector<HTMLElement>("#finder-status");
  const output = document.querySelector<HTMLElement>("#finder-output");
  if (!form || !dataEl || !statusEl || !output) return;
  const finderForm: HTMLFormElement = form;
  const status: HTMLElement = statusEl;
  const finderOutput: HTMLElement = output;

  let catalog: FinderListing[] = [];
  try {
    catalog = JSON.parse(dataEl.textContent ?? "[]") as FinderListing[];
  } catch {
    status.textContent = "The mower list on this page did not load.";
    return;
  }

  const sizeInput = required(finderForm.querySelector<HTMLInputElement>("#lawn-size"));
  const suffix = finderForm.querySelector<HTMLElement>("#lawn-suffix");
  const budgetInput = required(finderForm.querySelector<HTMLInputElement>("#budget"));
  const range = required(finderForm.querySelector<HTMLInputElement>("#budget-range"));
  const readout = finderForm.querySelector<HTMLOutputElement>("#budget-readout");
  const wireInput = required(finderForm.querySelector<HTMLInputElement>("#pref-wire"));
  const awdInput = required(finderForm.querySelector<HTMLInputElement>("#pref-awd"));
  document.querySelector<HTMLElement>("#finder-share")?.removeAttribute("hidden");
  const linkInput = document.querySelector<HTMLInputElement>("#finder-url");
  const copyStatus = document.querySelector<HTMLElement>("#finder-copy-status");
  const empty = document.querySelector<HTMLElement>("#finder-empty");
  const matchSection = document.querySelector<HTMLElement>("#finder-matches");
  const matchGrid = document.querySelector<HTMLElement>("#finder-match-grid");
  const matchCount = document.querySelector<HTMLElement>("#finder-match-count");
  const nearSection = document.querySelector<HTMLElement>("#finder-near");
  const nearGrid = document.querySelector<HTMLElement>("#finder-near-grid");
  const closestSection = document.querySelector<HTMLElement>("#finder-closest");
  const closestGrid = document.querySelector<HTMLElement>("#finder-closest-grid");
  const browseButton = document.querySelector<HTMLButtonElement>("#finder-show-browse");
  const browse = document.querySelector<HTMLElement>("#finder-browse");
  const presets = [...finderForm.querySelectorAll<HTMLButtonElement>("[data-acres]")];
  const budgetPresets = [...finderForm.querySelectorAll<HTMLButtonElement>("[data-budget]")];

  let mute = false;
  let unitNow: SizeUnit = "acres";
  let browseOpen = false;

  function selectedUnit(): SizeUnit {
    const picked = finderForm.querySelector<HTMLInputElement>('input[name="unit"]:checked');
    return picked?.value === "sqft" ? "sqft" : "acres";
  }

  function updatePresetLabels(): void {
    for (const button of presets) {
      const acres = Number(button.dataset.acres);
      const label = button.dataset.label ?? String(acres);
      if (unitNow === "sqft") {
        const text = Math.round(acres * SQFT_PER_ACRE).toLocaleString("en-US");
        button.textContent = label.endsWith("+") ? `${text}+` : text;
      } else {
        button.textContent = label;
      }
    }
    if (suffix) suffix.textContent = unitNow === "sqft" ? "sq ft" : "acres";
    sizeInput.step = unitNow === "sqft" ? "1" : "0.01";
    sizeInput.inputMode = unitNow === "sqft" ? "numeric" : "decimal";
  }

  function displayedAcres(): number | null {
    const raw = sizeInput.value.trim();
    if (raw === "") return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) return null;
    const acres = unitNow === "sqft" ? roundAcres(value / SQFT_PER_ACRE) : roundAcres(value);
    if (acres <= 0 || acres > MAX_LAWN_ACRES) return null;
    return acres;
  }

  function updatePresetPressed(): void {
    const acres = displayedAcres();
    for (const button of presets) {
      const preset = Number(button.dataset.acres);
      const on = acres != null && Math.abs(acres - preset) < 0.00005;
      button.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function updateReadout(): void {
    const raw = budgetInput.value.trim();
    const amount = raw === "" ? null : Number(raw);
    const text =
      amount == null || !Number.isFinite(amount) || amount <= 0 ? "No maximum" : priceLabel(Math.round(amount));
    if (readout) readout.textContent = text;
    range.setAttribute("aria-valuetext", text);
    for (const button of budgetPresets) {
      const preset = button.dataset.budget ?? "";
      const on = preset === "" ? raw === "" : raw !== "" && Number(raw) === Number(preset);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function syncRangeFromNumber(): void {
    if (budgetInput.value.trim() === "") range.value = String(BUDGET_SLIDER_MAX);
    else range.value = budgetInput.value;
  }

  function readState(): FinderState {
    const unit = selectedUnit();
    const rawSize = sizeInput.value.trim();
    let acres: number | null = null;
    let sqft: number | null = null;
    if (rawSize !== "") {
      const value = Number(rawSize);
      if (Number.isFinite(value) && value > 0) {
        if (unit === "sqft") {
          sqft = Math.round(value);
          acres = roundAcres(sqft / SQFT_PER_ACRE);
        } else {
          acres = roundAcres(value);
        }
      }
    }
    if (acres != null && (acres <= 0 || acres > MAX_LAWN_ACRES)) {
      acres = null;
      sqft = null;
    }
    const slope = finderForm.querySelector<HTMLInputElement>('input[name="slope"]:checked');
    const nav = finderForm.querySelector<HTMLInputElement>('input[name="nav"]:checked');
    let budget: number | null = null;
    if (budgetInput.value.trim() !== "") {
      const value = Math.round(Number(budgetInput.value));
      if (Number.isFinite(value) && value > 0 && value <= MAX_BUDGET) budget = value;
    }
    return {
      acres,
      unit,
      sqft: unit === "sqft" ? sqft : null,
      slopeId: slopeId(slope?.value ?? null),
      budget,
      wireFree: wireInput.checked,
      nav: navId(nav?.value ?? null),
      awd: awdInput.checked,
    };
  }

  function applyState(state: FinderState): void {
    mute = true;
    unitNow = state.unit;
    for (const radio of finderForm.querySelectorAll<HTMLInputElement>('input[name="unit"]')) {
      radio.checked = radio.value === state.unit;
    }
    if (state.unit === "sqft" && state.sqft != null) sizeInput.value = String(state.sqft);
    else if (state.acres != null) sizeInput.value = String(state.acres);
    else sizeInput.value = "";
    updatePresetLabels();
    for (const radio of finderForm.querySelectorAll<HTMLInputElement>('input[name="slope"]')) {
      radio.checked = radio.value === state.slopeId;
    }
    budgetInput.value = state.budget == null ? "" : String(state.budget);
    syncRangeFromNumber();
    for (const radio of finderForm.querySelectorAll<HTMLInputElement>('input[name="nav"]')) {
      radio.checked = radio.value === (state.nav ?? "");
    }
    wireInput.checked = state.wireFree;
    awdInput.checked = state.awd;
    updateReadout();
    updatePresetPressed();
    mute = false;
  }

  function fillCards(grid: HTMLElement, items: ScoredListing[], label: string): void {
    grid.replaceChildren();
    items.forEach((item, index) => {
      grid.append(renderCard(item, label, index < 2));
    });
  }

  function syncBrowse(ranked: boolean): void {
    const hideList = ranked && !browseOpen;
    document.documentElement.classList.toggle("finder-ranked", hideList);
    if (browseButton) {
      browseButton.hidden = !ranked;
      browseButton.textContent = hideList ? "Browse by published coverage" : "Hide coverage list";
      browseButton.setAttribute("aria-expanded", hideList ? "false" : "true");
    }
  }

  function render(state: FinderState): void {
    updatePresetPressed();
    updateReadout();
    const query = queryFromState(state);
    const share = `${location.origin}${location.pathname}${location.search}`;
    if (linkInput) linkInput.value = share;

    if (!query) {
      status.textContent = !state.acres
        ? "Enter a lawn size and the steepest slope. Budget and the other preferences are optional."
        : "Choose the steepest slope to rank matches.";
      if (empty) empty.hidden = true;
      if (matchSection) matchSection.hidden = true;
      if (nearSection) nearSection.hidden = true;
      if (closestSection) closestSection.hidden = true;
      browseOpen = false;
      syncBrowse(false);
      return;
    }

    const result = rankFinder(catalog, query);
    status.textContent = resultSummary(result, query);
    const hasMatches = result.matches.length > 0;
    if (empty) empty.hidden = hasMatches;
    if (matchSection && matchGrid) {
      matchSection.hidden = !hasMatches;
      if (matchCount) {
        matchCount.textContent = `${result.matches.length} ${result.matches.length === 1 ? "mower" : "mowers"}`;
      }
      fillCards(matchGrid, result.matches, "Why it fits");
    }
    if (nearSection && nearGrid) {
      const showNear = hasMatches && result.near.length > 0;
      nearSection.hidden = !showNear;
      if (showNear) fillCards(nearGrid, result.near.slice(0, NEAR_LIMIT), "Why it's close");
    }
    if (closestSection && closestGrid) {
      const showClosest = !hasMatches && result.closest.length > 0;
      closestSection.hidden = !showClosest;
      if (showClosest) fillCards(closestGrid, result.closest.slice(0, CLOSEST_LIMIT), "Why it's close");
    }
    syncBrowse(true);
  }

  function commit(): void {
    browseOpen = false;
    const state = readState();
    const params = paramsFromState(state);
    const query = params.toString();
    const next = query ? `${location.pathname}?${query}` : location.pathname;
    const current = `${location.pathname}${location.search}`;
    if (next !== current) history.replaceState(null, "", next);
    render(state);
  }

  function convertSize(from: SizeUnit, to: SizeUnit): void {
    const raw = Number(sizeInput.value);
    if (!Number.isFinite(raw) || raw <= 0) return;
    if (from === "acres" && to === "sqft") sizeInput.value = String(Math.round(raw * SQFT_PER_ACRE));
    if (from === "sqft" && to === "acres") sizeInput.value = String(roundAcres(raw / SQFT_PER_ACRE));
  }

  finderForm.addEventListener("input", (event) => {
    if (mute) return;
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "unit") return;
    if (target === range) budgetInput.value = range.value;
    if (target === budgetInput) syncRangeFromNumber();
    commit();
  });

  finderForm.addEventListener("change", (event) => {
    if (mute) return;
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "unit") {
      const next = selectedUnit();
      if (next !== unitNow) {
        convertSize(unitNow, next);
        unitNow = next;
        updatePresetLabels();
      }
    }
    commit();
  });

  finderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    browseOpen = false;
    commit();
    finderOutput.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  });

  for (const button of presets) {
    button.addEventListener("click", () => {
      const acres = Number(button.dataset.acres);
      sizeInput.value = unitNow === "sqft" ? String(Math.round(acres * SQFT_PER_ACRE)) : String(acres);
      commit();
    });
  }

  for (const button of budgetPresets) {
    button.addEventListener("click", () => {
      budgetInput.value = button.dataset.budget ?? "";
      syncRangeFromNumber();
      commit();
    });
  }

  browseButton?.addEventListener("click", () => {
    browseOpen = !browseOpen;
    syncBrowse(queryFromState(readState()) != null);
    if (browseOpen && browse) {
      browse.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  });

  document.querySelector("#finder-copy")?.addEventListener("click", async () => {
    if (!linkInput) return;
    linkInput.select();
    try {
      await navigator.clipboard.writeText(linkInput.value);
      if (copyStatus) copyStatus.textContent = "Copied.";
    } catch {
      if (copyStatus) copyStatus.textContent = "Select the link and copy it.";
    }
  });

  applyState(stateFromParams(new URLSearchParams(location.search)));
  commit();
}

function renderCard(item: ScoredListing, whyLabel: string, eager: boolean): HTMLElement {
  const { listing } = item;
  const article = document.createElement("article");
  article.className = "card";

  const photo = document.createElement("a");
  photo.className = "photo-plate photo-link";
  photo.href = listing.href;
  if (listing.image) {
    const img = document.createElement("img");
    img.src = listing.image;
    img.alt = listing.title;
    img.width = 1400;
    img.height = 1400;
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    photo.append(img);
  } else {
    const missing = document.createElement("div");
    missing.className = "photo-missing";
    missing.setAttribute("role", "img");
    missing.setAttribute("aria-label", `${listing.title}: official photo not on the manufacturer page`);
    const mark = document.createElement("span");
    mark.className = "photo-missing-mark";
    mark.textContent = "No official still";
    const copy = document.createElement("span");
    copy.className = "photo-missing-copy";
    copy.textContent = "The manufacturer page does not publish a usable product photo for this SKU.";
    missing.append(mark, copy);
    photo.append(missing);
  }

  const stamp = document.createElement("span");
  stamp.className = "price-stamp";
  stamp.textContent = priceLabel(listing.priceUsd);
  photo.append(stamp);

  if (listing.dealLabel) {
    const badge = document.createElement("span");
    badge.className = "deal-badge";
    const drop = document.createElement("span");
    drop.className = "deal-badge-drop";
    drop.textContent = listing.dealLabel;
    badge.append(drop);
    if (listing.dealAsOf) {
      const asOf = document.createElement("span");
      asOf.className = "deal-badge-asof";
      asOf.textContent = listing.dealAsOf;
      badge.append(asOf);
    }
    photo.append(badge);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const brand = document.createElement("p");
  brand.className = "brand";
  brand.textContent = listing.brand;

  const heading = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = listing.href;
  titleLink.textContent = listing.title;
  heading.append(titleLink);

  const why = document.createElement("p");
  why.className = "why-fit";
  const whyName = document.createElement("span");
  whyName.className = "why-label";
  whyName.textContent = whyLabel;
  why.append(whyName, document.createTextNode(item.why));

  const summary = document.createElement("p");
  summary.className = "verdict";
  summary.textContent = listing.cardSummary;

  const foot = document.createElement("div");
  foot.className = "card-foot";
  const more = document.createElement("a");
  more.href = listing.href;
  more.textContent = "Full listing";
  foot.append(more);

  body.append(brand, heading, why, summary, foot);
  article.append(photo, body);
  return article;
}
