import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCategoryCollections } from "@/services/firebase/categories.service";

export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getCategoryCollections();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  mostPopular: [],
  isLoading: false,
  error: null,
  lastFetched: null,
};

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    setCategories: (state, action) => {
      state.items = action.payload;
      state.mostPopular = action.payload.filter(
        (cat) => cat.category_type === "Most Popular"
      );
      state.isLoading = false;
      state.lastFetched = Date.now();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
        state.mostPopular = action.payload.filter(
          (cat) => cat.category_type === "Most Popular"
        );
        state.lastFetched = Date.now();
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setCategories } = categorySlice.actions;
export default categorySlice.reducer;

