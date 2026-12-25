import ContactusList from "@/app/components/PanelComponents/ContactusList";
import React from "react";

export const metadata = {
  title: "Contact Messages",
};

const contactIndex = () => {
  return (
    <div>
      <ContactusList />
    </div>
  );
};

export default contactIndex;
