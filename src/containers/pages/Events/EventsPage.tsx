import { useEffect } from "react";
import { Alert, CircularProgress, Stack, Typography } from "@mui/material";

import EventsList from "@/containers/Widgets/EventsList/EventsList.tsx";
import { useAppDispatch, useAppSelector } from "@/hooks/redux_hooks.ts";
import type { EventCardData } from "@/interfaces/eventInterface";
import { fetchEvents } from "@/slices/eventsSlice";
import type { EventResponse } from "@/types/eventTypes";

import styles from "./EventsPage.module.scss";

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const toEventCardData = (event: EventResponse): EventCardData => {
  const date = event.event_date ? new Date(event.event_date) : null;
  const type = event.type;
  const address = [
    event.venue?.city,
    event.venue?.street,
    event.venue?.building,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  return {
    id: String(event.id),
    name: event.name ?? "Мероприятие без названия",
    type:
      type === "conference" || type === "seminar" || type === "roundTable"
        ? type
        : null,
    date:
      date && !Number.isNaN(date.getTime())
        ? dateFormatter.format(date)
        : "Уточняется",
    time: "Уточняется",
    location: address || "Уточняется",
    sections: event.sections ?? [],
  };
};

const EventsPage = () => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector(
    (state) => state.eventsReducer,
  );

  useEffect(() => {
    void dispatch(fetchEvents());
  }, [dispatch]);

  return (
    <div className={styles.pageContainer}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h2">
          Мероприятия
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}
        {isLoading && <CircularProgress aria-label="Загрузка мероприятий" />}
        {!isLoading && items.length > 0 && (
          <EventsList events={items.map(toEventCardData)} />
        )}
        {!isLoading && !error && items.length === 0 && (
          <Typography color="text.secondary">
            Мероприятия пока не добавлены.
          </Typography>
        )}
      </Stack>
    </div>
  );
};

export default EventsPage;
