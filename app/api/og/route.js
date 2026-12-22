import { ImageResponse } from "next/og";

export const runtime = "edge";

function BrandLogo({ size = "md" }) {
  const isLg = size === "lg";
  const fontSize = isLg ? "46px" : "34px";
  const svgW = isLg ? 148 : 112;
  const svgH = isLg ? 22 : 18;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 800,
          letterSpacing: "-0.8px",
          lineHeight: 1,
          display: "flex",
          alignItems: "center",
        }}
      >
        <span style={{ color: "#ffffff" }}>itemz</span>
        <span style={{ color: "#febd69" }}>finder</span>
      </div>
      <svg
        width={svgW}
        height={svgH}
        viewBox="0 0 150 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ marginTop: "2px", marginLeft: "18px" }}
      >
        <path
          d="M6 5 C44 22, 98 22, 134 7"
          stroke="#febd69"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M126 3 L139 6 L133 17"
          stroke="#febd69"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "home";
  const title = (searchParams.get("title") || "").slice(0, 95);
  const subtitle = (searchParams.get("subtitle") || "").slice(0, 140);
  const price = searchParams.get("price") || "";
  const discount = searchParams.get("discount") || "";
  const img = searchParams.get("img") || "";

  const badgeMap = {
    home: "CURATED PRODUCT DISCOVERY",
    catalog: "COMPLETE PRODUCT CATALOG",
    category: "BROWSE CATEGORY",
    product: "FEATURED PRODUCT PICK",
    support: "CUSTOMER SUPPORT",
    login: "ADMIN PORTAL",
  };

  const badgeText = badgeMap[type] || badgeMap.home;
  const displayTitle =
    title ||
    (type === "catalog"
      ? "All Products & Top Deals"
      : type === "support"
      ? "Contact ItemzFinder"
      : type === "login"
      ? "Admin Sign In"
      : "Curated Products, Verified Specs & Top Deals");

  const displaySubtitle =
    subtitle ||
    (type === "category"
      ? "Explore top-rated picks, verified specs & active price drops."
      : type === "support"
      ? "Have a question or product suggestion? Reach out to our team."
      : type === "login"
      ? "Sign in to manage products, categories, and live deal sync."
      : "Explore top-rated products, verified specifications, and live deal savings.");

  // Product showcase layout: framed white contain image on left + details on right
  if (type === "product" && img) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "48px 56px",
            gap: "44px",
            background:
              "linear-gradient(135deg, #0b111a 0%, #131921 55%, #232f3e 100%)",
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              width: "430px",
              height: "510px",
              borderRadius: "24px",
              background: "#ffffff",
              padding: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <img
              src={img}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </div>

          <div
            style={{
              flex: 1,
              height: "510px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <BrandLogo size="md" />
              <div
                style={{
                  padding: "6px 14px",
                  borderRadius: "9999px",
                  background: "rgba(254, 189, 105, 0.14)",
                  border: "1px solid rgba(254, 189, 105, 0.4)",
                  color: "#febd69",
                  fontSize: "14px",
                  fontWeight: 700,
                  display: "flex",
                }}
              >
                {badgeText}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >
              <div
                style={{
                  fontSize: "35px",
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: "#ffffff",
                  display: "flex",
                }}
              >
                {displayTitle}
              </div>

              {(price || discount) && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                  }}
                >
                  {price && (
                    <div
                      style={{
                        fontSize: "44px",
                        fontWeight: 800,
                        color: "#febd69",
                        display: "flex",
                      }}
                    >
                      {price}
                    </div>
                  )}
                  {discount && (
                    <div
                      style={{
                        padding: "8px 16px",
                        borderRadius: "10px",
                        background: "#cc0c39",
                        color: "#ffffff",
                        fontSize: "22px",
                        fontWeight: 700,
                        display: "flex",
                      }}
                    >
                      {discount}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                fontSize: "20px",
                color: "#cbd5e1",
              }}
            >
              <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
              <span>Verified Specs</span>
              <span style={{ color: "#64748b" }}>•</span>
              <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
              <span>Direct Checkout</span>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  // Branded 1200x630 card for Home, Category, Catalog, Contact, Login
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "linear-gradient(135deg, #0b111a 0%, #131921 55%, #232f3e 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <BrandLogo size="lg" />

          <div
            style={{
              padding: "9px 20px",
              borderRadius: "9999px",
              background: "rgba(254, 189, 105, 0.14)",
              border: "1px solid rgba(254, 189, 105, 0.4)",
              color: "#febd69",
              fontSize: "17px",
              fontWeight: 700,
              letterSpacing: "1px",
              display: "flex",
            }}
          >
            {badgeText}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: type === "home" ? "52px" : "56px",
              fontWeight: 800,
              lineHeight: 1.18,
              color: "#ffffff",
              maxWidth: "980px",
              display: "flex",
            }}
          >
            {displayTitle}
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#cbd5e1",
              lineHeight: 1.38,
              maxWidth: "920px",
              display: "flex",
            }}
          >
            {displaySubtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "22px",
            fontSize: "21px",
            color: "#e2e8f0",
          }}
        >
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Curated Picks</span>
          <span style={{ color: "#64748b" }}>•</span>
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Verified Highlights</span>
          <span style={{ color: "#64748b" }}>•</span>
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Live Price Drops</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
