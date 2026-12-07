import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

import { getEventRegistrationOptions } from "@/services/eventRegistrationOptionsService";
import type { EventRegistrationOptions } from "@/types/eventRegistrationOptionsTypes";

type State = {
  optionsByEvent: Partial<Record<number, EventRegistrationOptions>>;
  loadingEventIds: number[];
  errorsByEvent: Partial<Record<number, string>>;
};

const initialState: State = {
  optionsByEvent: {},
  loadingEventIds: [],
  errorsByEvent: {},
};

export const fetchEventRegistrationOptions = createAsyncThunk<
  { eventId: number; options: EventRegistrationOptions },
  number,
  { rejectValue: string }
>("eventRegistrationOptions/fetch", async (eventId, { rejectWithValue }) => {
  try {
    return { eventId, options: await getEventRegistrationOptions(eventId) };
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      typeof error.response?.data?.detail === "string"
    ) {
      return rejectWithValue(error.response.data.detail);
    }

    return rejectWithValue("Не удалось загрузить варианты для заявки.");
  }
});

const eventRegistrationOptionsSlice = createSlice({
  name: "eventRegistrationOptions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventRegistrationOptions.pending, (state, action) => {
        const eventId = action.meta.arg;
        if (!state.loadingEventIds.includes(eventId)) {
          state.loadingEventIds.push(eventId);
        }
        delete state.errorsByEvent[eventId];
      })
      .addCase(fetchEventRegistrationOptions.fulfilled, (state, action) => {
        const { eventId, options } = action.payload;
        state.loadingEventIds = state.loadingEventIds.filter(
          (id) => id !== eventId,
        );
        state.optionsByEvent[eventId] = options;
        delete state.errorsByEvent[eventId];
      })
      .addCase(fetchEventRegistrationOptions.rejected, (state, action) => {
        const eventId = action.meta.arg;
        state.loadingEventIds = state.loadingEventIds.filter(
          (id) => id !== eventId,
        );
        state.errorsByEvent[eventId] =
          action.payload ?? "Не удалось загрузить варианты для заявки.";
      });
  },
});

export default eventRegistrationOptionsSlice.reducer;
