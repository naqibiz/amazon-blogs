import React from "react";
import SkeletonLoader from "./SkeletonLoader/SkeletonLoader";
import Link from "next/link";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { getCategoryPath, slugifyCategoryName } from "@/utils/productUrl";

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
              {navigationItems.map((nav, i) => {
                if (
                  nav?.link_type === "multi_category" &&
                  Array.isArray(nav?.categories) &&
                  nav.categories.length > 0
                ) {
                  return (
                    <li key={nav?.id || i} className="nav_has_dropdown">
                      <button type="button" className="nav_dropdown_trigger">
                        <span>{nav.nav_name}</span>
                        <FiChevronDown size={13} />
                      </button>
                      <div className="nav_dropdown_menu">
                        <div className="nav_dropdown_header">
                          Browse Categories
                        </div>
                        {nav.categories.map((cat, idx) => {
                          const rawSlug =
                            cat?.category_slug || cat?.category_name || "";
                          const slug = slugifyCategoryName(rawSlug);
                          return (
                            <Link
                              key={slug || idx}
                              href={getCategoryPath(slug)}
                              className="nav_dropdown_link"
                            >
                              <span>{cat?.category_name}</span>
                              <FiChevronRight size={13} />
                            </Link>
                          );
                        })}
                      </div>
                    </li>
                  );
                }

                const href =
                  nav?.link_type === "page"
                    ? nav?.page_url || "/"
                    : getCategoryPath(
                        slugifyCategoryName(
                          nav?.category_type || nav?.category || ""
                        )
                      );

                return (
                  <li key={nav?.id || i}>
                    <Link href={href}>{nav.nav_name}</Link>
                  </li>
                );
              })}
            </>
          )}
        </ul>
      </nav>
    </div>
  );
};

export default HeaderBottom;
