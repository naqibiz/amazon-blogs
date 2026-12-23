import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const type = searchParams.get("type") || "home";
  const title = (searchParams.get("title") || "").slice(0, 95);
  const price = searchParams.get("price") || "";
  const discount = searchParams.get("discount") || "";
  const img = searchParams.get("img") || "";

  const darkLogoUrl = `${origin}/assets/images/dark-logo.png`;
  const siteUrlLogo = `${origin}/assets/images/site-url-logo.svg`;

  // Product showcase layout: consistent 1200x630 card with contain image + site-url-logo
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
              <img
                src={siteUrlLogo}
                alt="ItemzFinder"
                style={{
                  width: "210px",
                  height: "54px",
                  objectFit: "contain",
                }}
              />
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
                FEATURED PICK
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
                {title || "Featured Product"}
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
                gap: "16px",
                fontSize: "19px",
                color: "#cbd5e1",
              }}
            >
              <span>Verified Highlights</span>
              <span style={{ color: "#febd69" }}>•</span>
              <span>Live Deal Pricing</span>
              <span style={{ color: "#febd69" }}>•</span>
              <span>Direct Checkout</span>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  // Amazon-style clean logo-only preview for Home, Category, Catalog, Contact, Auth
  return new ImageResponse(
    (
      <div
        style={{
          width: "600px",
          height: "600px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          padding: "56px",
        }}
      >
        <img
          src={darkLogoUrl}
          alt="ItemzFinder"
          width={488}
          height={125}
          style={{
            width: "488px",
            height: "125px",
            objectFit: "contain",
          }}
        />
      </div>
    ),
    { width: 600, height: 600 }
  );
}
