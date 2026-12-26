"use client";
import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/services/firebase/config";
import { store, persistor } from "./index";
import { setNavigations } from "./slices/navSlice";
import { setCategories } from "./slices/categorySlice";
import { setProducts } from "./slices/productSlice";
import { setBanners } from "./slices/bannerSlice";

const serializeTimestamp = (val) => {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate().toISOString();
  return val;
};

function RealtimeFirestoreSync() {
  useEffect(() => {
    const unsubNav = onSnapshot(
      collection(db, "navigations"),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        store.dispatch(setNavigations(items));
      },
      (err) => console.error("Realtime navigations listener error:", err)
    );

    const unsubCat = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        store.dispatch(setCategories(items));
      },
      (err) => console.error("Realtime categories listener error:", err)
    );

    const unsubProd = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: serializeTimestamp(data.createdAt),
            lastSyncedAt: serializeTimestamp(data.lastSyncedAt),
          };
        });
        store.dispatch(setProducts(items));
      },
      (err) => console.error("Realtime products listener error:", err)
    );

    const unsubBanner = onSnapshot(
      collection(db, "bannerSetting"),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: serializeTimestamp(data.createdAt),
            updatedAt: serializeTimestamp(data.updatedAt),
          };
        });
        store.dispatch(setBanners(items));
      },
      (err) => console.error("Realtime banners listener error:", err)
    );

    return () => {
      unsubNav();
      unsubCat();
      unsubProd();
      unsubBanner();
    };
  }, []);

  return null;
}

export default function ReduxProvider({ children }) {
  // persistor is initialized on client in store/index.js without blocking SSR/first paint
  void persistor;
  return (
    <Provider store={store}>
      <RealtimeFirestoreSync />
      {children}
    </Provider>
  );
}
