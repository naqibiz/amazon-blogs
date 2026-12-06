"use client";
import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import {
  FiAward,
  FiCheckCircle,
  FiExternalLink,
  FiTag,
} from "react-icons/fi";

const TRUST_ITEMS = [
  {
    icon: FiAward,
    title: "Curated Amazon Picks",
    subtitle: "Hand-picked top-rated items",
  },
  {
    icon: FiCheckCircle,
    title: "Verified Specs & Details",
    subtitle: "Key highlights & features",
  },
  {
    icon: FiExternalLink,
    title: "Official Amazon Links",
    subtitle: "Direct secure checkout",
  },
  {
    icon: FiTag,
    title: "Live Deals & Savings",
    subtitle: "Clear list price & discounts",
  },
];

const TrustStrip = () => {
  return (
    <section className="trust_strip_section">
      <Container>
        <Row className="g-3">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Col key={item.title} xs={6} lg={3}>
                <div className="trust_strip_card">
                  <div className="trust_strip_icon">
                    <Icon size={18} />
                  </div>
                  <div className="trust_strip_text">
                    <p className="trust_strip_title">{item.title}</p>
                    <p className="trust_strip_sub">{item.subtitle}</p>
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      </Container>
    </section>
  );
};

export default TrustStrip;
