import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "ItemzFinder — Curated Products, Verified Specs & Top Deals";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0b111a 0%, #131921 55%, #232f3e 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "9999px",
              background: "rgba(254, 189, 105, 0.14)",
              border: "1px solid rgba(254, 189, 105, 0.4)",
              color: "#febd69",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "1px",
            }}
          >
            CURATED PRODUCT DISCOVERY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              letterSpacing: "-1px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span>itemz</span>
            <span style={{ color: "#febd69" }}>finder</span>
          </div>
          <div
            style={{
              fontSize: "30px",
              color: "#cbd5e1",
              lineHeight: 1.35,
              maxWidth: "900px",
            }}
          >
            Explore top-rated products, verified specifications, and live price
            drops in one place.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            fontSize: "22px",
            color: "#e2e8f0",
          }}
        >
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Verified Highlights</span>
          <span style={{ color: "#64748b" }}>•</span>
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Live Price Drops</span>
          <span style={{ color: "#64748b" }}>•</span>
          <span style={{ color: "#febd69", fontWeight: 700 }}>✓</span>
          <span>Direct Checkout</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
