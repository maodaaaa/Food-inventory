import { DEFAULT_ITEM } from "./config.js";
import { defaultExpiryDate } from "./date-utils.js";

export function readForm(elements) {
  return {
    name: elements.itemNameInput.value,
    barcode: elements.barcodeInput.value,
    expiryDate: elements.expiryDateInput.value,
    expiryType: elements.expiryTypeInput.value,
    quantity: elements.quantityInput.value,
    location: elements.locationInput.value,
    memo: elements.memoInput.value
  };
}

export function resetForm(elements) {
  elements.form.reset();
  elements.editingIdInput.value = "";
  elements.quantityInput.value = String(DEFAULT_ITEM.quantity);
  elements.locationInput.value = DEFAULT_ITEM.location;
  elements.expiryTypeInput.value = DEFAULT_ITEM.expiryType;
  elements.saveBtn.textContent = "保存";
  setDefaultDate(elements);
}

export function fillForm(elements, item) {
  elements.editingIdInput.value = item.id;
  elements.itemNameInput.value = item.name;
  elements.barcodeInput.value = item.barcode || "";
  elements.expiryDateInput.value = item.expiryDate;
  elements.expiryTypeInput.value = item.expiryType;
  elements.quantityInput.value = item.quantity;
  elements.locationInput.value = item.location;
  elements.memoInput.value = item.memo || "";
  elements.saveBtn.textContent = "更新";
  elements.itemNameInput.focus();
}

export function setDefaultDate(elements) {
  if (!elements.expiryDateInput.value) {
    elements.expiryDateInput.value = defaultExpiryDate();
  }
}
