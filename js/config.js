export const STORAGE_KEYS = {
  items: "expiry-note-items-v1",
  theme: "expiry-note-theme-v1"
};

export const FILTERS = {
  all: "all",
  danger: "danger",
  expired: "expired"
};

export const THEMES = {
  light: "light",
  dark: "dark"
};

export const DEFAULT_ITEM = {
  quantity: 1,
  location: "冷蔵",
  expiryType: "consume"
};

export const VIEWS = {
  scan: "scan",
  list: "list"
};

export const ITEM_ACTIONS = {
  edit: "edit",
  used: "used",
  delete: "delete"
};

export const BARCODE_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"];

export const ZXING_BROWSER_URL = "https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm";

export const VIDEO_CONSTRAINTS = {
  video: { facingMode: { ideal: "environment" } },
  audio: false
};

export const PRODUCT_LOOKUP = {
  endpoint: "https://world.openfoodfacts.org/api/v2/product",
  fields: ["code", "product_name", "product_name_ja", "generic_name", "brands", "quantity"]
};
