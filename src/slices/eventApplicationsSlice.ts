import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

import { getMyEventApplications } from "@/services/eventApplicationService";
import type { IEventParticipation } from "@/types/eventApplicationTypes";

type EventApplicationsState = {
  items: IEventParticipation[];
  isLoading: boolean;
  error: string | null;
};

const initialState: EventApplicationsState = {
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
      .addCase(fetchMyEventApplications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyEventApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyEventApplications.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload ??
          "Не удалось загрузить заявки. Проверьте, что backend запущен.";
      });
  },
});

export const { clearEventApplicationsError } = eventApplicationsSlice.actions;

export default eventApplicationsSlice.reducer;
