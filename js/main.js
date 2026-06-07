import { FILTERS, ITEM_ACTIONS, VIEWS } from "./config.js";
import { getElements } from "./elements.js";
import { fillForm, readForm, resetForm, setDefaultDate } from "./form-view.js";
import { buildItem, filterItems, loadItems, reduceQuantity, saveItems, upsertItem } from "./items.js";
import { renderItems, setFilterButtons } from "./list-view.js";
import { switchView } from "./navigation-view.js";
import { lookupProductByBarcode } from "./product-lookup.js";
import { createScanner } from "./scanner.js";
import { initTheme } from "./theme.js";

const elements = getElements();

let items = loadItems();
let activeFilter = FILTERS.all;

const scanner = createScanner(elements, {
  onKnownBarcode: fillKnownBarcode
});

init();

function init() {
  initTheme(elements.themeToggle);
  setDefaultDate(elements);
  bindEvents();
  render();
}

function bindEvents() {
  elements.appTabs.forEach((button) => {
    button.addEventListener("click", () => {
      switchView(elements, button.dataset.view);
      if (button.dataset.view !== VIEWS.scan) scanner.stop();
    });
  });

  elements.form.addEventListener("submit", handleSubmit);
  elements.clearBtn.addEventListener("click", () => resetForm(elements));
  elements.searchInput.addEventListener("input", render);
  elements.barcodeInput.addEventListener("change", () => fillKnownBarcode(elements.barcodeInput.value.trim()));
  elements.startScanBtn.addEventListener("click", scanner.start);
  elements.stopScanBtn.addEventListener("click", scanner.stop);
  elements.itemList.addEventListener("click", handleItemAction);

  elements.filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      setFilterButtons(elements, activeFilter);
      render();
    });
  });

  window.addEventListener("beforeunload", scanner.stop);
}

function handleSubmit(event) {
  event.preventDefault();

  const editingId = elements.editingIdInput.value;
  const existingItem = items.find((item) => item.id === editingId);
  const item = buildItem(readForm(elements), existingItem);

  if (!item.name || !item.expiryDate) return;

  items = upsertItem(items, item);
  persistAndRender();
  resetForm(elements);
  switchView(elements, VIEWS.list);
}

function handleItemAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = items.find((entry) => entry.id === button.dataset.id);
  if (!item) return;

  if (button.dataset.action === ITEM_ACTIONS.edit) {
    fillForm(elements, item);
    switchView(elements, VIEWS.scan);
    return;
  }

  if (button.dataset.action === ITEM_ACTIONS.used) {
    items = reduceQuantity(items, item.id);
    persistAndRender();
    return;
  }

  if (button.dataset.action === ITEM_ACTIONS.delete) {
    items = items.filter((entry) => entry.id !== item.id);
    persistAndRender();
  }
}

async function fillKnownBarcode(value) {
  const known = items.find((item) => item.barcode === value);
  if (!known || elements.itemNameInput.value) {
    if (!elements.itemNameInput.value) await fillProductFromLookup(value);
    return;
  }

  elements.itemNameInput.value = known.name;
  elements.expiryTypeInput.value = known.expiryType;
  elements.locationInput.value = known.location;
  elements.memoInput.value = known.memo || "";
  elements.itemNameInput.focus();
}

async function fillProductFromLookup(barcode) {
  elements.itemNameInput.placeholder = "商品情報を検索中...";

  try {
    const product = await lookupProductByBarcode(barcode);
    if (product?.name && !elements.itemNameInput.value) {
      elements.itemNameInput.value = product.name;
      if (product.memo && !elements.memoInput.value) elements.memoInput.value = product.memo;
    }
  } catch {
    // Lookup is a convenience feature; manual entry remains the fallback.
  } finally {
    elements.itemNameInput.placeholder = "牛乳、豚こま肉、豆腐";
    elements.itemNameInput.focus();
  }
}

function persistAndRender() {
  saveItems(items);
  render();
}

function render() {
  renderItems(elements, filterItems(items, activeFilter, elements.searchInput.value), items);
}
