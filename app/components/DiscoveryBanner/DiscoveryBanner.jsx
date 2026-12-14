import React from "react";
import Link from "next/link";
import { Container } from "react-bootstrap";
import { FiArrowRight, FiShield, FiTag, FiTrendingDown } from "react-icons/fi";

const DiscoveryBanner = () => {
  const highlights = [
    {
      icon: FiTag,
      title: "Curated Top Picks",
      desc: "Hand-filtered items worth your budget",
    },
    {
      icon: FiTrendingDown,
      title: "Live Price Drops",
      desc: "Clear list price & real discount %",
    },
    {
      icon: FiShield,
      title: "Verified Highlights",
      desc: "Key specs before you check out",
    },
  ];

  return (
    <section className="discovery_promo_section">
      <Container>
        <div className="discovery_promo_card">
          <div className="discovery_promo_left">
            <span className="discovery_eyebrow">ITEMZFINDER ADVANTAGE</span>
            <h2>Smarter Product Discovery, Real Savings</h2>
            <p>
              Skip endless scrolling. Compare verified specs, track live price
              drops, and jump straight to trusted deals in one place.
            </p>
            <Link href="/products" className="discovery_cta_btn">
              <span>Explore Full Catalog</span>
              <FiArrowRight size={16} />
            </Link>
          </div>

          <div className="discovery_promo_features">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div className="discovery_feature_tile" key={item.title}>
                  <span className="discovery_feature_icon">
                    <Icon size={17} />
                  </span>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default DiscoveryBanner;
