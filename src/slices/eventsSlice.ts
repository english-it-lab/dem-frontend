import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getEvents } from "@/services/eventService";
import type { EventListResponse } from "@/types/eventTypes";

type EventsState = {
  items: EventListResponse;
  isLoading: boolean;
  error: string | null;
  currentRequestId: string | null;
};

const initialState: EventsState = {
  items: [],
  isLoading: false,
  error: null,
  currentRequestId: null,
};

export const fetchEvents = createAsyncThunk("events/fetchEvents", () =>
  getEvents(),
);

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state, action) => {
        state.currentRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.currentRequestId = null;
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.currentRequestId = null;
        state.isLoading = false;
        state.error = "Не удалось загрузить мероприятия. Попробуйте ещё раз.";
      });
  },
});

export default eventsSlice.reducer;
