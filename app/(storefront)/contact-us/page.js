import React from "react";
import ContactUs from "@/app/components/ContactUs/ContactUs";

export const metadata = {
  title: "Contact Us",
  description:
    "Have a question, feedback, or product suggestion? Reach out directly to the ItemzFinder team.",
  openGraph: {
    title: "Contact Us | ItemzFinder",
    description:
      "Have a question, feedback, or product suggestion? Reach out directly to the ItemzFinder team.",
    url: "/contact-us",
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
