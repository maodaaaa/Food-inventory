import { PRODUCT_LOOKUP } from "./config.js";

export async function lookupProductByBarcode(barcode) {
  const url = new URL(`${PRODUCT_LOOKUP.endpoint}/${encodeURIComponent(barcode)}.json`);
  url.searchParams.set("fields", PRODUCT_LOOKUP.fields.join(","));
  url.searchParams.set("lc", "ja");

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json();
  if (data.status !== 1 || !data.product) return null;

  return normalizeProduct(data.product);
}

function normalizeProduct(product) {
  const name = firstText(
    product.product_name_ja,
    product.product_name,
    product.generic_name,
    product.brands
  );

  if (!name) return null;

  return {
    name,
    memo: firstText(product.brands, product.quantity)
  };
}

function firstText(...values) {
  return values.find((value) => typeof value === "string" && value.trim())?.trim() || "";
}
