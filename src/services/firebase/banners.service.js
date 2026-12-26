import {
  addDoc,
  collection,
  doc,
  getDocs,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { toast } from "react-toastify";
import { toastStyle } from "@/utils/toast";
import { db } from "./config";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../cloudinary/cloudinary.service";

// ADD BANNERSETTING COLLECTION
export async function addBannerSetting(bannerSetting) {
  try {
    const { feature_images = [], status = "published" } = bannerSetting;

    if (!Array.isArray(feature_images) || feature_images.length === 0) {
      toast.error("No feature images selected.", toastStyle);
      return { success: false };
    }

    const bannerSettingRef = collection(db, "bannerSetting");
    const bannerSettingSnapshot = await getDocs(bannerSettingRef);
    let existingDoc = bannerSettingSnapshot.docs[0];

    let existingImages = existingDoc ? existingDoc.data().imageUrls || [] : [];

    const imageUploadPromises = feature_images.map(async (image) => {
      if (image && image.name) {
        const uploaded = await uploadToCloudinary(image);
        return uploaded ? { ...uploaded, status } : null;
      } else {
        console.error("Invalid image:", image);
        return null;
      }
    });

    const imageUrls = (await Promise.all(imageUploadPromises)).filter(Boolean);

    if (imageUrls.length === 0) {
      toast.error("Failed to upload images.", toastStyle);
      return { success: false };
    }

    const updatedImages = [...existingImages, ...imageUrls];

    if (existingDoc) {
      await updateDoc(doc(db, "bannerSetting", existingDoc.id), {
        imageUrls: updatedImages,
        updatedAt: Timestamp.now(),
      });
    } else {
      await addDoc(bannerSettingRef, {
        imageUrls: updatedImages,
        createdAt: Timestamp.now(),
      });
    }

    toast.success(
      status === "hidden"
        ? "Banners uploaded as hidden"
        : "Banners uploaded and published",
      toastStyle
    );
    return { success: true };
  } catch (error) {
    console.error("ERROR BANNER:", error);
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// DELETE BANNERSETTING IMAGE
export async function deleteBannerSettingImage(imagePath) {
  try {
    if (!imagePath) {
      toast.error("Invalid image path.", toastStyle);
      return { success: false };
    }

    const bannerSettingRef = collection(db, "bannerSetting");
    const bannerSettingSnapshot = await getDocs(bannerSettingRef);
    let existingDoc = bannerSettingSnapshot.docs[0];

    if (!existingDoc) {
      toast.error("No document found to delete images from.", toastStyle);
      return { success: false };
    }

    let existingImages = existingDoc.data().imageUrls || [];

    const updatedImages = existingImages.filter(
      (img) => img.path !== imagePath && img.url !== imagePath
    );

    try {
      await deleteFromCloudinary(imagePath);
    } catch (cloudErr) {
      console.warn(
        "Cloudinary delete warning (continuing Firestore removal):",
        cloudErr
      );
    }

    await updateDoc(doc(db, "bannerSetting", existingDoc.id), {
      imageUrls: updatedImages,
      updatedAt: Timestamp.now(),
    });

    toast.success("Banner deleted successfully", toastStyle);
    return { success: true };
  } catch (error) {
    console.error("Error deleting image:", error);
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// DELETE MULTIPLE BANNERSETTING IMAGES
export async function deleteMultipleBannerImages(imagePaths = []) {
  try {
    if (!Array.isArray(imagePaths) || imagePaths.length === 0) {
      toast.error("No banners selected.", toastStyle);
      return { success: false };
    }

    const bannerSettingRef = collection(db, "bannerSetting");
    const bannerSettingSnapshot = await getDocs(bannerSettingRef);
    const existingDoc = bannerSettingSnapshot.docs[0];

    if (!existingDoc) {
      toast.error("No banner document found.", toastStyle);
      return { success: false };
    }

    const pathSet = new Set(imagePaths);
    const existingImages = existingDoc.data().imageUrls || [];
    const updatedImages = existingImages.filter(
      (img) => !pathSet.has(img.path) && !pathSet.has(img.url)
    );

    await Promise.allSettled(
      imagePaths.map((p) => deleteFromCloudinary(p))
    );

    await updateDoc(doc(db, "bannerSetting", existingDoc.id), {
      imageUrls: updatedImages,
      updatedAt: Timestamp.now(),
    });

    toast.success(
      `${imagePaths.length} ${
        imagePaths.length === 1 ? "banner" : "banners"
      } deleted successfully`,
      toastStyle
    );
    return { success: true };
  } catch (error) {
    console.error("Error deleting multiple banners:", error);
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// UPDATE VISIBILITY STATUS FOR ONE OR MULTIPLE BANNERS
export async function updateBannerStatus(imagePaths = [], nextStatus = "published") {
  try {
    if (!Array.isArray(imagePaths) || imagePaths.length === 0) {
      return { success: false };
    }

    const bannerSettingRef = collection(db, "bannerSetting");
    const bannerSettingSnapshot = await getDocs(bannerSettingRef);
    const existingDoc = bannerSettingSnapshot.docs[0];

    if (!existingDoc) {
      return { success: false };
    }

    const pathSet = new Set(imagePaths);
    const existingImages = existingDoc.data().imageUrls || [];
    const updatedImages = existingImages.map((img) =>
      pathSet.has(img.path) || pathSet.has(img.url)
        ? { ...img, status: nextStatus }
        : img
    );

    await updateDoc(doc(db, "bannerSetting", existingDoc.id), {
      imageUrls: updatedImages,
      updatedAt: Timestamp.now(),
    });

    toast.success(
      nextStatus === "hidden"
        ? "Banner hidden from storefront"
        : "Banner published to storefront",
      toastStyle
    );
    return { success: true };
  } catch (error) {
    console.error("Error updating banner status:", error);
    toast.error(error.message, toastStyle);
    return { success: false, error: error.message };
  }
}

// GET BANNERSETTING COLLECTION
export async function getBannerSetting() {
  try {
    const querySnapshot = await getDocs(collection(db, "bannerSetting"));
    const bannerSettingItems = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate
          ? data.createdAt.toDate().toISOString()
          : data.createdAt || null,
        updatedAt: data.updatedAt?.toDate
          ? data.updatedAt.toDate().toISOString()
          : data.updatedAt || null,
      };
    });
    return bannerSettingItems;
  } catch (error) {
    console.error("Error fetching bannerSetting items:", error);
    toast.error("Failed to fetch bannerSetting items", toastStyle);
    return [];
  }
}

