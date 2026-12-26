import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { toast } from "react-toastify";
import { toastStyle } from "@/utils/toast";
import { db } from "./config";

// Sort navigations consistently: legacy items (no createdAt) first, then ascending by order / createdAt
export function sortNavigationItems(items = []) {
  return [...items].sort((a, b) => {
    const aTime =
      typeof a?.order === "number"
        ? a.order
        : typeof a?.createdAt === "number"
        ? a.createdAt
        : 0;
    const bTime =
      typeof b?.order === "number"
        ? b.order
        : typeof b?.createdAt === "number"
        ? b.createdAt
        : 0;
    if (aTime !== bTime) return aTime - bTime;
    return String(a?.id || "").localeCompare(String(b?.id || ""));
  });
}

// ADD NAVIGATION
export async function addNavigation(navInfo) {
  try {
    const now = Date.now();
    const payload = {
      nav_name: navInfo.nav_name || "",
      link_type: navInfo.link_type || "category",
      category: navInfo.category || "",
      category_type: navInfo.category_type || "",
      categories: Array.isArray(navInfo.categories) ? navInfo.categories : [],
      page_url: navInfo.page_url || "",
      type: navInfo.type || "",
      show_in_header: navInfo.show_in_header !== false,
      createdAt: now,
      order: typeof navInfo.order === "number" ? navInfo.order : now,
    };
    const docRef = await addDoc(collection(db, "navigations"), payload);

    toast.success("Navigation item added successfully", toastStyle);
    return { success: true, id: docRef.id, item: { id: docRef.id, ...payload } };
  } catch (error) {
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// GET NAVIGATION
export async function getNavigationItems() {
  try {
    const querySnapshot = await getDocs(collection(db, "navigations"));
    const navigationItems = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return sortNavigationItems(navigationItems);
  } catch (error) {
    console.error("Error fetching navigation items:", error);
    toast.error("Failed to fetch navigation items", toastStyle);
    return [];
  }
}

// UPDATE NAVIGATION ITEM
export async function updateNavigationItem(id, updatedData) {
  try {
    const navigationDoc = doc(db, "navigations", id);
    await updateDoc(navigationDoc, updatedData);
    toast.success("Navigation item updated successfully", toastStyle);
    return { success: true };
  } catch (error) {
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// DELETE NAVIGATION ITEM
export async function deleteNavigationItem(id) {
  try {
    const navigationDoc = doc(db, "navigations", id);
    await deleteDoc(navigationDoc);
    toast.success("Navigation item deleted successfully", toastStyle);
    return { success: true };
  } catch (error) {
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

