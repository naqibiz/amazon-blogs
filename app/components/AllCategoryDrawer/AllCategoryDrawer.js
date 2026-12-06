"use client";
import React, { useMemo, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { FiChevronRight, FiGrid, FiSearch } from "react-icons/fi";
import Link from "next/link";

const AllCategoryDrawer = ({
  handleCategoryDrawer,
  navigationItems = [],
  categoryItems = [],
}) => {
  const [searchCollection, setSearchCollection] = useState("");

  const combinedItems = useMemo(() => {
    const map = new Map();

    categoryItems.forEach((cat) => {
      const slug = cat?.category_slug || "";
      const name = cat?.category_name || "";
      if (!slug || !name) return;
      map.set(slug.toLowerCase(), {
        id: cat.id || slug,
        name,
        slug,
        image: cat?.imageUrls?.[0]?.url || "",
      });
    });

    navigationItems.forEach((nav) => {
      const slug = nav?.category_type || "";
      const name = nav?.nav_name || nav?.category || "";
      if (!slug || !name) return;
      if (!map.has(slug.toLowerCase())) {
        map.set(slug.toLowerCase(), {
          id: nav.id || slug,
          name,
          slug,
          image: "",
        });
      }
    });

    return Array.from(map.values());
  }, [categoryItems, navigationItems]);

  const filteredItems = useMemo(() => {
    const q = searchCollection.trim().toLowerCase();
    if (!q) return combinedItems;
    return combinedItems.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
  }, [combinedItems, searchCollection]);

  return (
    <div className="category_menu_drawer_content">
      <div className="drawer_header">
        <div className="drawer_header_title">
          <FiGrid size={18} color="#f3971b" />
          <p>Browse Categories</p>
        </div>
        <button
          type="button"
          className="close drawer_close_btn"
          onClick={handleCategoryDrawer}
          aria-label="Close menu"
        >
          <RxCross2 color="#fff" size={20} />
        </button>
      </div>

      <div className="search_collection">
        <div className="drawer_search_box">
          <FiSearch size={15} className="drawer_search_icon" />
          <input
            type="text"
            value={searchCollection}
            placeholder="Search categories..."
            onChange={(e) => setSearchCollection(e.target.value)}
          />
        </div>
      </div>

      <div className="collection_list">
        <div className="collection_list_inner">
          <ul>
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <li key={item.id} onClick={handleCategoryDrawer}>
                  <Link
                    href={`/product-category?category=${encodeURIComponent(
                      item.slug
                    )}&name=${encodeURIComponent(item.name)}`}
                  >
                    <div className="drawer_item_left">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="drawer_item_thumb"
                        />
                      ) : (
                        <span className="drawer_item_icon_fallback">
                          <FiGrid size={14} />
                        </span>
                      )}
                      <span className="drawer_item_name">{item.name}</span>
                    </div>
                    <FiChevronRight size={16} className="drawer_item_arrow" />
                  </Link>
                </li>
              ))
            ) : (
              <li className="drawer_empty_item">No categories found</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AllCategoryDrawer;
