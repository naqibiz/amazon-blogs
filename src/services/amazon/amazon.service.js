const MARKETPLACE_DOMAINS = {
  US: "amazon.com",
  UK: "amazon.co.uk",
  CA: "amazon.ca",
  DE: "amazon.de",
  FR: "amazon.fr",
  IN: "amazon.in",
  AE: "amazon.ae",
};

export function getPartnerTag() {
  return process.env.AMAZON_PARTNER_TAG || "itemzfinder-20";
}

export function getMarketplace() {
  return (process.env.AMAZON_MARKETPLACE || "US").toUpperCase();
}

export function extractAsin(input = "") {
  const trimmed = String(input).trim();
  if (/^[A-Z0-9]{10}$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const urlMatch = trimmed.match(
    /(?:\/dp\/|\/gp\/product\/|\/ASIN\/|asin=)([A-Z0-9]{10})/i
  );
  return urlMatch?.[1] ? urlMatch[1].toUpperCase() : null;
}

export function buildAffiliateUrl(asin, rawUrl = "") {
  const tag = getPartnerTag();
  const domain =
    MARKETPLACE_DOMAINS[getMarketplace()] || MARKETPLACE_DOMAINS.US;

  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      parsed.searchParams.set("tag", tag);
      return parsed.toString();
    } catch {
      // fall through to canonical URL
    }
  }

  return asin
    ? `https://www.${domain}/dp/${asin}?tag=${encodeURIComponent(tag)}`
    : "";
}

function parseNumericPrice(rawPrice) {
  if (rawPrice === null || rawPrice === undefined) return "";
  const cleaned = String(rawPrice).replace(/[^0-9.]/g, "");
  return cleaned || "";
}

function computeDiscountPercentage(currentPrice, originalPrice) {
  const current = parseFloat(currentPrice);
  const original = parseFloat(originalPrice);
  if (!Number.isFinite(current) || !Number.isFinite(original)) return "";
  if (original <= current || current <= 0) return "";
  return String(Math.round(((original - current) / original) * 100));
}

function getRapidApiHeaders() {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) return null;

  const host =
    process.env.RAPIDAPI_HOST || "real-time-amazon-data.p.rapidapi.com";

  return {
    host,
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": host,
    },
  };
}

export async function fetchAmazonProductByAsin(input) {
  const asin = extractAsin(input);
  if (!asin) {
    return {
      success: false,
      status: 400,
      error: "Please enter a valid 10-character ASIN or Amazon product URL.",
    };
  }

  const rapid = getRapidApiHeaders();
  if (!rapid) {
    return {
      success: false,
      configured: false,
      status: 503,
      error:
        "RAPIDAPI_KEY is not configured yet. Add RAPIDAPI_KEY to .env.local to fetch live Amazon products.",
    };
  }

  const country = getMarketplace();
  const url = `https://${rapid.host}/product-details?asin=${encodeURIComponent(
    asin
  )}&country=${encodeURIComponent(country)}`;

  const res = await fetch(url, {
    method: "GET",
    headers: rapid.headers,
    cache: "no-store",
  });

  const payload = await res.json();
  const item = payload?.data;

  if (!res.ok || !item || !item.product_title) {
    return {
      success: false,
      status: res.ok ? 404 : res.status,
      error:
        payload?.message ||
        payload?.error?.message ||
        "Product not found on Amazon for this ASIN.",
    };
  }

  const aboutItems = Array.isArray(item.about_product)
    ? item.about_product.filter(Boolean)
    : [];

  const infoObj = item.product_information || item.product_details || {};
  const specifications = Object.entries(infoObj)
    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== "")
    .slice(0, 12)
    .map(([label, value]) => ({
      label: String(label),
      value: String(value),
    }));

  const rawPhotos = Array.isArray(item.product_photos)
    ? item.product_photos
    : [];
  const images = [
    ...(item.product_photo ? [item.product_photo] : []),
    ...rawPhotos,
  ]
    .filter((img, idx, arr) => typeof img === "string" && img.startsWith("http") && arr.indexOf(img) === idx)
    .slice(0, 6);

  const categoryFromPath =
    Array.isArray(item.category_path) && item.category_path.length > 0
      ? item.category_path[0]?.name || ""
      : "";
  const categoryName =
    categoryFromPath || item.category?.name || "Electronics";

  const shortDesc =
    aboutItems.slice(0, 2).join(" ") ||
    item.product_description?.slice(0, 220) ||
    item.product_title;

  const fullDesc =
    item.product_description ||
    aboutItems.join("\n\n") ||
    item.product_title;

  const currentPrice = parseNumericPrice(item.product_price);
  const originalPrice = parseNumericPrice(
    item.product_original_price ||
      item.product_list_price ||
      item.original_price
  );
  const discountPercentage =
    computeDiscountPercentage(currentPrice, originalPrice) ||
    parseNumericPrice(item.discount_percentage || item.savings_percentage);

  return {
    success: true,
    status: 200,
    product: {
      product_title: item.product_title,
      product_price: currentPrice,
      product_original_price: originalPrice,
      discount_percentage: discountPercentage,
      product_number_sin: item.asin || asin,
      product_url: buildAffiliateUrl(item.asin || asin, item.product_url),
      product_short_description: shortDesc.slice(0, 320),
      product_description: fullDesc,
      about_items: aboutItems,
      specifications,
      imageUrls: images,
      categoryName,
      tags: [categoryName, item.asin || asin].filter(Boolean),
    },
  };
}

export async function searchAmazonProducts(query, page = 1) {
  const trimmed = String(query || "").trim();
  if (!trimmed) {
    return {
      success: false,
      status: 400,
      error: "Please enter a search keyword.",
    };
  }

  const rapid = getRapidApiHeaders();
  if (!rapid) {
    return {
      success: false,
      configured: false,
      status: 503,
      error:
        "RAPIDAPI_KEY is not configured yet. Add RAPIDAPI_KEY to .env.local to search live Amazon products.",
    };
  }

  const country = getMarketplace();
  const url = `https://${rapid.host}/search?query=${encodeURIComponent(
    trimmed
  )}&page=${encodeURIComponent(page)}&country=${encodeURIComponent(country)}`;

  const res = await fetch(url, {
    method: "GET",
    headers: rapid.headers,
    cache: "no-store",
  });

  const payload = await res.json();
  const rawProducts = payload?.data?.products;

  if (!res.ok || !Array.isArray(rawProducts)) {
    return {
      success: false,
      status: res.ok ? 404 : res.status,
      error:
        payload?.message ||
        payload?.error?.message ||
        "Failed to search Amazon products.",
    };
  }

  const results = rawProducts.slice(0, 12).map((item) => ({
    asin: item.asin,
    title: item.product_title,
    price: parseNumericPrice(item.product_price),
    formattedPrice: item.product_price || "",
    image: item.product_photo || "",
    rating: item.product_star_rating || "",
    url: buildAffiliateUrl(item.asin, item.product_url),
  }));

  return {
    success: true,
    status: 200,
    results,
  };
}
