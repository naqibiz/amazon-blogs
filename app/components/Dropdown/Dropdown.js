"use client";
import React, { useEffect, useRef, useState } from "react";
import { TiArrowSortedUp, TiArrowSortedDown } from "react-icons/ti";
import { FiSearch, FiCheck } from "react-icons/fi";

const Dropdown = ({
  searchable = false,
  label = "",
  searchPlaceholder = "",
  selectedValue,
  setSelectedValue,
  data = [],
  searchKey = "",
  displayKey = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const filteredOptions = data.filter((option) => {
    if (typeof option === "object" && option[searchKey]) {
      return option[searchKey].toLowerCase().includes(searchTerm.toLowerCase());
    }
    return false;
  });

  const handleToggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSelectOption = (option) => {
    setSelectedValue(option);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="custom_dropdown">
      {label && <label className="input-label form-label">{label}</label>}
      <div className={`dropdown ${isOpen ? "is_open" : ""}`} ref={dropdownRef}>
        <div className="value" onClick={handleToggleDropdown}>
          <p className={selectedValue ? "has_value" : "placeholder_text"}>
            {selectedValue ? selectedValue : "Select an option"}
          </p>
          {isOpen ? <TiArrowSortedUp /> : <TiArrowSortedDown />}
        </div>
        {isOpen && (
          <div className="dropdown_main">
            {searchable && (
              <div className="search_input_dropdown">
                <FiSearch size={14} className="dropdown_search_icon" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder={searchPlaceholder}
                />
              </div>
            )}
            <ul>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => {
                  const isSelected = option[displayKey] === selectedValue;
                  return (
                    <li
                      key={index}
                      className={isSelected ? "selected" : ""}
                      onClick={() => handleSelectOption(option)}
                    >
                      <span>{option[displayKey]}</span>
                      {isSelected && <FiCheck size={14} />}
                    </li>
                  );
                })
              ) : (
                <li className="empty_option">No options found</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dropdown;
