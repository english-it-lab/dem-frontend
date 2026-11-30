import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

import { getEventProgram } from "@/services/eventProgramService";
import type { EventProgram } from "@/types/eventProgramTypes";

type EventProgramState = {
  items: Partial<Record<number, EventProgram>>;
  isLoading: boolean;
  error: string | null;
};

const initialState: EventProgramState = {
  items: {},
  isLoading: false,
  error: null,
};

const getEventProgramErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError(error)) return "Неизвестная ошибка.";

  if (error.response?.status === 404) return "Мероприятие не найдено.";

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  return "Не удалось загрузить данные мероприятия. Проверьте, что backend запущен.";
};

export const fetchEventProgram = createAsyncThunk<
  { eventId: number; program: EventProgram },
  number,
  { rejectValue: string }
>("eventProgram/fetchEventProgram", async (eventId, { rejectWithValue }) => {
  try {
    return { eventId, program: await getEventProgram(eventId) };
  } catch (error) {
    return rejectWithValue(getEventProgramErrorMessage(error));
  }
});

export const eventProgramSlice = createSlice({
  name: "eventProgram",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventProgram.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEventProgram.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items[action.payload.eventId] = action.payload.program;
      })
      .addCase(fetchEventProgram.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload ??
          "Не удалось загрузить данные мероприятия. Проверьте, что backend запущен.";
      });
  },
});

export default eventProgramSlice.reducer;
