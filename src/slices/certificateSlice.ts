import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  certificateError,
  downloadCertificate,
  getCertificates,
  getRoster,
  preview,
  publish,
} from "@/services/certificateService";
import { userSlice } from "@/slices/userSlice";
import type {
  CertificateDashboard,
  Preview,
  Publication,
} from "@/types/certificateTypes";

const request = createAsyncThunk.withTypes<{ rejectValue: string }>();

export const fetchCertificates = request(
  "certificates/list",
  async (_, { signal, rejectWithValue }) => {
    try {
      return await getCertificates(signal);
    } catch (error) {
      return rejectWithValue(await certificateError(error));
    }
  },
);

export const saveCertificate = request(
  "certificates/download",
  async (id: number, { signal, rejectWithValue }) => {
    try {
      await downloadCertificate(id, signal);
    } catch (error) {
      return rejectWithValue(await certificateError(error));
    }
  },
);

export const fetchRoster = request(
  "certificates/roster",
  async (id: number, { signal, rejectWithValue }) => {
    try {
      return await getRoster(id, signal);
    } catch (error) {
      return rejectWithValue(await certificateError(error));
    }
  },
);

export const publishResults = request(
  "certificates/publish",
  async (
    { id, data }: { id: number; data: Publication },
    { rejectWithValue },
  ) => {
    try {
      await publish(id, data);
    } catch (error) {
      return rejectWithValue(await certificateError(error));
    }
  },
);

export const previewCertificate = request(
  "certificates/preview",
  async (
    { id, data }: { id: number; data: Preview },
    { signal, rejectWithValue },
  ) => {
    try {
      await preview(id, data, signal);
    } catch (error) {
      return rejectWithValue(await certificateError(error));
    }
  },
);

type State = {
  data: CertificateDashboard | null;
  requestId: string | null;
  error: string | null;
};
const initialState: State = { data: null, requestId: null, error: null };

const slice = createSlice({
  name: "certificates",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(userSlice.actions.clearSession, () => initialState)
      .addCase(userSlice.actions.setUser, () => initialState)
      .addCase(fetchCertificates.pending, (state, action) => {
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchCertificates.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.data = action.payload;
      })
      .addCase(fetchCertificates.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.error = action.payload ?? null;
      });
  },
});

export default slice.reducer;
