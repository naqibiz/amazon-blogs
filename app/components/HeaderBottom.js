import React from "react";
import SkeletonLoader from "./SkeletonLoader/SkeletonLoader";
import Link from "next/link";

const HeaderBottom = ({ navigationItems = [], loading }) => {
  return (
    <div className="navigation_items">
      <nav>
        <ul>
          {loading ? (
            [1, 2, 3, 4].map((val) => (
              <li key={`sk-${val}`}>
                <SkeletonLoader height={20} width={82} borderRadius={6} />
              </li>
            ))
          ) : (
            <>
              <li>
                <Link href="/products">All Products</Link>
              </li>
              {navigationItems.map((nav, i) => (
                <li key={nav?.id || i}>
                  <Link
                    href={{
                      pathname: "/product-category",
                      query: {
                        category: nav?.category_type,
                        name: nav?.category,
                      },
                    }}
                  >
                    {nav.nav_name}
                  </Link>
                </li>
              ))}
            </>
          )}
        </ul>
      </nav>
    </div>
  );
};

export default HeaderBottom;
