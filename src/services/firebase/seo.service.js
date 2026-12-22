import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";
import { db } from "./config";

import { formatCategorySlug } from "@/utils/productUrl";

export async function getProductForSeo({ asin = "", id = "" } = {}) {
  try {
    const cleanId = String(id || "").trim();
    const cleanAsin = String(asin || "").trim();

    if (cleanId) {
      const snap = await getDoc(doc(db, "products", cleanId));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() };
      }
    }

    if (cleanAsin) {
      const q = query(
        collection(db, "products"),
        where("product_number_sin", "==", cleanAsin.toUpperCase()),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const first = snap.docs[0];
        return { id: first.id, ...first.data() };
      }

      // Fallback: check if identifier was a doc id or different casing
      const docFallback = await getDoc(doc(db, "products", cleanAsin));
      if (docFallback.exists()) {
        return { id: docFallback.id, ...docFallback.data() };
      }
    }

    return null;
  } catch (error) {
    console.error("getProductForSeo error:", error);
    return null;
  }
}

export async function getCategoryForSeo(slug = "") {
  try {
    const cleanSlug = String(slug || "").trim();
    if (!cleanSlug) return null;

    const q = query(
      collection(db, "categories"),
      where("category_slug", "==", cleanSlug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const first = snap.docs[0];
      return { id: first.id, ...first.data() };
    }
    return null;
  } catch (error) {
    console.error("getCategoryForSeo error:", error);
    return null;
  }
}

export async function buildProductMetadata({ asin = "", id = "", path = "" }) {
  const product = await getProductForSeo({ asin, id });
  if (!product) {
    const fallbackOg = "/api/og?type=product";
    return {
      title: "Product Details",
      description:
        "View product specifications, highlights, and live deal pricing on ItemzFinder.",
      openGraph: {
        type: "website",
        title: "Product Details | ItemzFinder",
        description:
          "View product specifications, highlights, and live deal pricing on ItemzFinder.",
        images: [{ url: fallbackOg, width: 1200, height: 630, alt: "ItemzFinder Product" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "Product Details | ItemzFinder",
        images: [fallbackOg],
      },
    };
  }

  const price = product?.product_price ? `$${product.product_price}` : "";
  const discount =
    Number(product?.discount_percentage) > 0
      ? `-${product.discount_percentage}% OFF`
      : "";
  const title = `${product.product_title}${
    price ? ` — ${price}${discount ? ` (${discount})` : ""}` : ""
  }`;
  const description = (
    product?.product_short_description ||
    product?.product_description ||
    `Explore ${product.product_title} specifications and highlights on ItemzFinder.`
  ).slice(0, 160);

  const imageUrl = product?.imageUrls?.[0]?.url || "";
  const ogParams = new URLSearchParams({
    type: "product",
    title: product.product_title || "",
  });
  if (price) ogParams.set("price", price);
  if (discount) ogParams.set("discount", discount);
  if (imageUrl) ogParams.set("img", imageUrl);
  const ogImageUrl = `/api/og?${ogParams.toString()}`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title: `${title} | ItemzFinder`,
      description,
      ...(path ? { url: path } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: product.product_title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ItemzFinder`,
      description,
      images: [ogImageUrl],
    },
  };
}

export async function buildCategoryMetadata({
  slug = "",
  name = "",
  path = "",
}) {
  const cat = await getCategoryForSeo(slug);
  const categoryName =
    name || cat?.category_name || formatCategorySlug(slug) || "Category";
  const title = `${categoryName} — Curated Picks & Deals`;
  const description = `Browse top-rated products, verified specs, and live price drops in ${categoryName} on ItemzFinder.`;

  const ogParams = new URLSearchParams({
    type: "category",
    title: categoryName,
    subtitle: `Browse curated picks, verified specs & live deals in ${categoryName}.`,
  });
  const ogImageUrl = `/api/og?${ogParams.toString()}`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title: `${title} | ItemzFinder`,
      description,
      ...(path ? { url: path } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${categoryName} — ItemzFinder`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ItemzFinder`,
      description,
      images: [ogImageUrl],
    },
  };
}
