import React from "react";
import { LuInbox } from "react-icons/lu";

const NotFound = ({
  title = "No Records Found",
  description = "There are no items to display right now.",
  icon: Icon = LuInbox,
}) => {
  return (
    <div className="admin_empty_state">
      <div className="admin_empty_icon">
        <Icon size={28} />
      </div>
      <h4 className="admin_empty_title">{title}</h4>
      {description && <p className="admin_empty_desc">{description}</p>}
    </div>
  );
};

export default NotFound;
