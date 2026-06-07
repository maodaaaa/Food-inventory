import { DEFAULT_ITEM } from "./config.js";
import { formatDate } from "./date-utils.js";
import { getExpiryStatus, summarizeItems } from "./items.js";

export function renderItems(elements, visibleItems, allItems) {
  elements.itemList.innerHTML = visibleItems.map(cardTemplate).join("");
  elements.emptyState.hidden = visibleItems.length > 0;
  renderSummary(elements, allItems);
}

export function setFilterButtons(elements, activeFilter) {
  elements.filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === activeFilter);
  });
}

function renderSummary(elements, items) {
  const summary = summarizeItems(items);
  elements.todayCount.textContent = summary.today;
  elements.soonCount.textContent = summary.soon;
  elements.totalCount.textContent = summary.total;
}

function cardTemplate(item) {
  const state = getExpiryStatus(item.expiryDate);
  const typeLabel = item.expiryType === "best" ? "賞味期限" : "消費期限";
  const memo = item.memo ? `<span>${escapeHtml(item.memo)}</span>` : "";
  const barcode = item.barcode ? `<span>${escapeHtml(item.barcode)}</span>` : "<span>バーコードなし</span>";

  return `
    <article class="food-card ${state.className}">
      <div class="food-main">
        <div class="food-title">
          <strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong>
          <span class="badge ${state.badgeClass}">${state.label}</span>
        </div>
        <div class="food-meta">
          <span>${escapeHtml(item.location)}</span>
          <span>${Number(item.quantity || DEFAULT_ITEM.quantity)}個</span>
          ${barcode}
          ${memo}
        </div>
      </div>
      <div class="date-block">
        <strong>${formatDate(item.expiryDate)}</strong>
        <span>${typeLabel}</span>
      </div>
      <button class="small-button used" type="button" data-action="used" data-id="${item.id}">使った</button>
      <div class="card-actions">
        <button class="small-button" type="button" data-action="edit" data-id="${item.id}">編集</button>
        <button class="small-button delete" type="button" data-action="delete" data-id="${item.id}">削除</button>
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
