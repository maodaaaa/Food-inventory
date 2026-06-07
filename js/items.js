import { DEFAULT_ITEM, FILTERS, STORAGE_KEYS } from "./config.js";
import { daysUntil } from "./date-utils.js";
import { loadJson, saveJson } from "./storage.js";

export function loadItems() {
  return loadJson(STORAGE_KEYS.items, []);
}

export function saveItems(items) {
  saveJson(STORAGE_KEYS.items, items);
}

export function buildItem(formFields, existingItem) {
  const now = new Date().toISOString();

  return {
    id: existingItem?.id || crypto.randomUUID(),
    name: formFields.name.trim(),
    barcode: formFields.barcode.trim(),
    expiryDate: formFields.expiryDate,
    expiryType: formFields.expiryType,
    quantity: Math.max(1, Number(formFields.quantity || DEFAULT_ITEM.quantity)),
    location: formFields.location,
    memo: formFields.memo.trim(),
    createdAt: existingItem?.createdAt || now,
    updatedAt: now
  };
}

export function upsertItem(items, item) {
  const exists = items.some((entry) => entry.id === item.id);
  return exists ? items.map((entry) => (entry.id === item.id ? item : entry)) : [item, ...items];
}

export function reduceQuantity(items, id) {
  return items.flatMap((item) => {
    if (item.id !== id) return [item];
    const quantity = Math.max(0, Number(item.quantity) - 1);
    return quantity === 0 ? [] : [{ ...item, quantity }];
  });
}

export function filterItems(items, filter, query) {
  const normalizedQuery = query.trim().toLowerCase();

  return [...items]
    .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate))
    .filter((item) => matchesQuery(item, normalizedQuery) && matchesFilter(item, filter));
}

export function summarizeItems(items) {
  return {
    today: items.filter((item) => daysUntil(item.expiryDate) <= 0).length,
    soon: items.filter((item) => {
      const days = daysUntil(item.expiryDate);
      return days > 0 && days <= 3;
    }).length,
    total: items.reduce((sum, item) => sum + Number(item.quantity || DEFAULT_ITEM.quantity), 0)
  };
}

export function getExpiryStatus(dateString) {
  const days = daysUntil(dateString);

  if (days < 0) return { label: `${Math.abs(days)}日超過`, className: "expired", badgeClass: "danger" };
  if (days === 0) return { label: "今日まで", className: "today", badgeClass: "danger" };
  if (days <= 3) return { label: `あと${days}日`, className: "soon", badgeClass: "warning" };
  return { label: `あと${days}日`, className: "fresh", badgeClass: "" };
}

function matchesQuery(item, query) {
  if (!query) return true;
  return [item.name, item.barcode, item.location, item.memo]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query));
}

function matchesFilter(item, filter) {
  const days = daysUntil(item.expiryDate);
  return (
    filter === FILTERS.all ||
    (filter === FILTERS.danger && days <= 3) ||
    (filter === FILTERS.expired && days < 0)
  );
}
