"use client";
import React from "react";
import { Provider } from "react-redux";
import { store, persistor } from "./index";

export default function ReduxProvider({ children }) {
  // persistor is initialized on client in store/index.js without blocking SSR/first paint
  void persistor;
  return <Provider store={store}>{children}</Provider>;
}
