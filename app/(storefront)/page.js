import CategoryListings from "@/app/components/CategoryListings/CategoryListings";
import LatestProducts from "@/app/components/LatestProducts/LatestProducts";
import TopProductBanners from "@/app/components/TopProductBanners/TopProductBanners";
import TrustStrip from "@/app/components/TrustStrip/TrustStrip";
import TopDealsSection from "@/app/components/TopDealsSection/TopDealsSection";
import DiscoveryBanner from "@/app/components/DiscoveryBanner/DiscoveryBanner";

export const metadata = {
  title: "ItemzFinder — Curated Products, Verified Specs & Top Deals",
  description:
    "Discover top-rated products, verified specifications, and active price drops curated for smart shoppers on ItemzFinder.",
  openGraph: {
    title: "ItemzFinder — Curated Products, Verified Specs & Top Deals",
    description:
      "Discover top-rated products, verified specifications, and active price drops curated for smart shoppers on ItemzFinder.",
    url: "/",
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
