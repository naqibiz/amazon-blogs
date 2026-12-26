/**
 * Build a clean Amazon-style product URL: /product/<slug>/dp/<ASIN-or-id>
 */
export function slugifyProductTitle(title = "") {
  const slug = String(title)
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");

  return slug || "item";
}

export function getProductPath(product) {
  if (!product) return "/products";
  const slug = slugifyProductTitle(product?.product_title);
  const sin = String(product?.product_number_sin || "").trim();
  const identifier = sin || product?.id || "";

  if (!identifier) return "/products";
  return `/product/${encodeURIComponent(slug)}/dp/${encodeURIComponent(
    identifier
  )}`;
}

/**
 * Build a clean category URL: /category/<slug>
 */
export function slugifyCategoryName(name = "") {
  return String(name)
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCategoryPath(slug = "") {
  const cleaned = String(slug || "").trim();
  if (!cleaned) return "/products";
  return `/category/${encodeURIComponent(cleaned)}`;
}

export function formatCategorySlug(slug = "") {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
