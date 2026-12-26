import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  addNavigation,
  deleteNavigationItem,
  getNavigationItems,
  sortNavigationItems,
  updateNavigationItem,
} from "@/services/firebase/navigations.service";

const filterHeaderNavItems = (items = []) =>
  items.filter((val) => {
    if (val?.show_in_header === false) return false;
    return (
      val?.link_type === "page" ||
      val?.link_type === "multi_category" ||
      val?.show_in_header === true ||
      val?.type === "Most Popular"
    );
  });

export const fetchNavigations = createAsyncThunk(
  "nav/fetchNavigations",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getNavigationItems();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createNavigationItem = createAsyncThunk(
  "nav/createNavigationItem",
  async (navInfo, { rejectWithValue }) => {
    try {
      const res = await addNavigation(navInfo);
      if (!res?.success) {
        return rejectWithValue(res?.error || "Failed to add navigation item");
      }
      return res.item;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const editNavigationItem = createAsyncThunk(
  "nav/editNavigationItem",
  async ({ id, updatedData }, { rejectWithValue }) => {
    try {
      const res = await updateNavigationItem(id, updatedData);
      if (!res?.success) {
        return rejectWithValue(res?.error || "Failed to update navigation item");
      }
      return { id, updatedData };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeNavigationItem = createAsyncThunk(
  "nav/removeNavigationItem",
  async (id, { rejectWithValue }) => {
    try {
      const res = await deleteNavigationItem(id);
      if (!res?.success) {
        return rejectWithValue(res?.error || "Failed to delete navigation item");
      }
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  mostPopular: [],
  isCategoryDrawerOpen: false,
  isLoading: false,
  isMutating: false,
  error: null,
  lastFetched: null,
};

const navSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    toggleCategoryDrawer: (state) => {
      state.isCategoryDrawerOpen = !state.isCategoryDrawerOpen;
    },
    setCategoryDrawerOpen: (state, action) => {
      state.isCategoryDrawerOpen = action.payload;
    },
    setNavigations: (state, action) => {
      const sorted = sortNavigationItems(action.payload);
      state.items = sorted;
      state.mostPopular = filterHeaderNavItems(sorted);
      state.isLoading = false;
      state.lastFetched = Date.now();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNavigations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNavigations.fulfilled, (state, action) => {
        state.isLoading = false;
        const sorted = sortNavigationItems(action.payload);
        state.items = sorted;
        state.mostPopular = filterHeaderNavItems(sorted);
        state.lastFetched = Date.now();
      })
      .addCase(fetchNavigations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createNavigationItem.pending, (state) => {
        state.isMutating = true;
      })
      .addCase(createNavigationItem.fulfilled, (state, action) => {
        state.isMutating = false;
        if (
          action.payload &&
          !state.items.some((item) => item.id === action.payload.id)
        ) {
          state.items = sortNavigationItems([...state.items, action.payload]);
          state.mostPopular = filterHeaderNavItems(state.items);
          state.lastFetched = Date.now();
        }
      })
      .addCase(createNavigationItem.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload;
      })
      .addCase(editNavigationItem.pending, (state) => {
        state.isMutating = true;
      })
      .addCase(editNavigationItem.fulfilled, (state, action) => {
        state.isMutating = false;
        const { id, updatedData } = action.payload;
        state.items = state.items.map((item) =>
          item.id === id ? { ...item, ...updatedData } : item
        );
        state.mostPopular = filterHeaderNavItems(state.items);
        state.lastFetched = Date.now();
      })
      .addCase(editNavigationItem.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload;
      })
      .addCase(removeNavigationItem.pending, (state) => {
        state.isMutating = true;
      })
      .addCase(removeNavigationItem.fulfilled, (state, action) => {
        state.isMutating = false;
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.mostPopular = filterHeaderNavItems(state.items);
        state.lastFetched = Date.now();
      })
      .addCase(removeNavigationItem.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload;
      });
  },
});

export const { toggleCategoryDrawer, setCategoryDrawerOpen, setNavigations } =
  navSlice.actions;
export default navSlice.reducer;

