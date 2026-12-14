import { combineReducers, configureStore } from "@reduxjs/toolkit";

import eventApplicationsReducer from "@/slices/eventApplicationsSlice";
import eventProgramReducer from "@/slices/eventProgramSlice";
import eventsReducer from "@/slices/eventsSlice";
import groupsReducer from "@/slices/groupsSlice";
import juriesReducer from "@/slices/juriesSlice";
import sectionsReducer from "@/slices/sectionsSlice";
import topicsReducer from "@/slices/topicsSlice";
import universitiesReducer from "@/slices/universitiesSlice";
import usersReducer from "@/slices/usersSlice";

import userReducer from "../slices/userSlice";

const rootReducer = combineReducers({
  eventApplicationsReducer,
  eventProgramReducer,
  eventsReducer,
  groupsReducer,
  juriesReducer,
  sectionsReducer,
  topicsReducer,
  universitiesReducer,
  userReducer,
  usersReducer,
});

export const setupStore = () => {
  return configureStore({
    reducer: rootReducer,
  });
};

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore["dispatch"];
