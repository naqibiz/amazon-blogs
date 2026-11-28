/** @format */

import React from "react";
import Loader from "./Loader";

const Button = ({
  btnTitle,
  loadingText,
  className = "",
  btnClassName = "",
  type = "button",
  disabled,
  onClick,
  isLoading,
}) => {
  return (
    <div className={`custom_buttom ${className}`}>
      <button
        type={type}
        disabled={isLoading ? true : disabled}
        onClick={onClick}
        className={`${btnClassName} custom_button_inner ${
          isLoading ? "cursor-not-allowed" : ""
        }`}
      >
        {isLoading ? (
          <span className="btn_loading_content">
            <Loader />
            {loadingText && <span>{loadingText}</span>}
          </span>
        ) : (
          btnTitle
        )}
      </button>
    </div>
  );
};

export default Button;
