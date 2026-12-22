import React from "react";
import ContactUs from "@/app/components/ContactUs/ContactUs";

export const metadata = {
  title: "Contact Us",
  description:
    "Have a question, feedback, or product suggestion? Reach out directly to the ItemzFinder team.",
  openGraph: {
    type: "website",
    title: "Contact Us | ItemzFinder",
    description:
      "Have a question, feedback, or product suggestion? Reach out directly to the ItemzFinder team.",
    url: "/contact-us",
    images: [
      {
        url: "/api/og?type=support",
        width: 1200,
        height: 630,
        alt: "Contact Us | ItemzFinder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | ItemzFinder",
    description:
      "Have a question, feedback, or product suggestion? Reach out directly to the ItemzFinder team.",
    images: ["/api/og?type=support"],
  },
};

const ContactIndex = () => {
  return (
    <div>
      <ContactUs />
    </div>
  );
};

export default ContactIndex;
