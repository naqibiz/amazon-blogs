import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBannerSetting } from "@/services/firebase/banners.service";

export const fetchBanners = createAsyncThunk(
  "banners/fetchBanners",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getBannerSetting();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  isLoading: false,
  error: null,
  lastFetched: null,
};

const bannerSlice = createSlice({
  name: "banners",
  initialState,
  reducers: {
    setBanners: (state, action) => {
      state.items = action.payload;
      state.isLoading = false;
      state.lastFetched = Date.now();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBanners.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
        state.lastFetched = Date.now();
      })
      .addCase(fetchBanners.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setBanners } = bannerSlice.actions;
export default bannerSlice.reducer;
