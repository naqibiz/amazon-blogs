import CategoryListings from "@/app/components/CategoryListings/CategoryListings";
import LatestProducts from "@/app/components/LatestProducts/LatestProducts";
import TopProductBanners from "@/app/components/TopProductBanners/TopProductBanners";
import TrustStrip from "@/app/components/TrustStrip/TrustStrip";
import TopDealsSection from "@/app/components/TopDealsSection/TopDealsSection";
import DiscoveryBanner from "@/app/components/DiscoveryBanner/DiscoveryBanner";

export const metadata = {
  title: "ItemzFinder. Find Better. Save More.",
  description:
    "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
  openGraph: {
    type: "website",
    title: "ItemzFinder. Find Better. Save More.",
    description:
      "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
    url: "/",
    images: [
      {
        url: "/api/og?type=home",
        width: 600,
        height: 600,
        alt: "ItemzFinder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ItemzFinder. Find Better. Save More.",
    description:
      "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
    images: ["/api/og?type=home"],
  },
};

export default function Home() {
  return (
    <div className="middle_content">
      <TopProductBanners />
      <TrustStrip />
      <div className="category_product_listing">
        <CategoryListings />
      </div>
      <TopDealsSection />
      <DiscoveryBanner />
      <div className="latest_product_listing">
        <LatestProducts />
      </div>
    </div>
  );
}
