import CategoryListings from "@/app/components/CategoryListings/CategoryListings";
import LatestProducts from "@/app/components/LatestProducts/LatestProducts";
import TopProductBanners from "@/app/components/TopProductBanners/TopProductBanners";
import TrustStrip from "@/app/components/TrustStrip/TrustStrip";

export default function Home() {
  return (
    <div className="middle_content">
      <TopProductBanners />
      <TrustStrip />
      <div className="category_product_listing">
        <CategoryListings />
      </div>
      <div className="latest_product_listing">
        <LatestProducts />
      </div>
    </div>
  );
}
