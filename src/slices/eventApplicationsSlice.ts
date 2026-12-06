import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

import { getMyEventApplications } from "@/services/eventApplicationService";
import { userSlice } from "@/slices/userSlice";
import type { IEventParticipation } from "@/types/eventApplicationTypes";

type EventApplicationsState = {
  userId: string | null;
  activeRequestId: string | null;
  items: IEventParticipation[];
  isLoading: boolean;
  error: string | null;
};

const initialState: EventApplicationsState = {
  userId: null,
  activeRequestId: null,
  items: [],
  isLoading: false,
  error: null,
};

const getErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError(error)) return "Неизвестная ошибка.";

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  return "Не удалось загрузить заявки. Проверьте, что backend запущен.";
};

export const fetchMyEventApplications = createAsyncThunk<
  IEventParticipation[],
  void,
  { rejectValue: string }
>("eventApplications/fetchMine", async (_, { rejectWithValue }) => {
  try {
    return await getMyEventApplications();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const eventApplicationsSlice = createSlice({
  name: "eventApplications",
  initialState,
  reducers: {
    clearEventApplicationsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userSlice.actions.setUser, (state, { payload }) => {
        if (state.userId !== payload.id) {
          return { ...initialState, userId: payload.id };
        }
      })
      .addCase(userSlice.actions.clearSession, () => initialState)
      .addCase(fetchMyEventApplications.pending, (state, action) => {
        if (state.userId === null) return;

        state.activeRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyEventApplications.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;

        state.activeRequestId = null;
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyEventApplications.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;

        state.activeRequestId = null;
        state.isLoading = false;
        state.error =
          action.payload ??
          "Не удалось загрузить заявки. Проверьте, что backend запущен.";
      });
  },
});

export const { clearEventApplicationsError } = eventApplicationsSlice.actions;

export default eventApplicationsSlice.reducer;
