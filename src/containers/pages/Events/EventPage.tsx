import { useEffect } from "react";
import { Alert, CircularProgress, Stack } from "@mui/material";
import { useParams } from "react-router-dom";

import { mockEvents } from "@/constants/mockData.ts";
import EventDetailsCard from "@/containers/Widgets/EventCard/EventDetailsCard.tsx";
import EventCommittee from "@/containers/Widgets/EventCommittee/EventCommittee.tsx";
import EventJury from "@/containers/Widgets/EventJury/EventJury.tsx";
import { useAppDispatch, useAppSelector } from "@/hooks/redux_hooks.ts";
import { fetchEventProgram } from "@/slices/eventProgramSlice.ts";
import { fetchEventRegistrationOptions } from "@/slices/eventRegistrationOptionsSlice";

import { mapProgramToEvent } from "./eventProgramMapper";
import styles from "./EventsPage.module.scss";

const EventPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector(
    (state) => state.eventProgramReducer,
  );
  const { optionsByEvent, errorsByEvent } = useAppSelector(
    (state) => state.eventRegistrationOptionsReducer,
  );

  const parsedEventId = eventId ? Number(eventId) : Number.NaN;
  const numericEventId =
    Number.isInteger(parsedEventId) && parsedEventId > 0 ? parsedEventId : null;
  const mockEvent = mockEvents.find((event) => event.id === eventId);
  const program = numericEventId === null ? undefined : items[numericEventId];

  useEffect(() => {
    if (numericEventId === null) return;

    void dispatch(fetchEventProgram(numericEventId));
    void dispatch(fetchEventRegistrationOptions(numericEventId));
  }, [dispatch, numericEventId]);

  const registrationOptions = numericEventId
    ? optionsByEvent[numericEventId]
    : undefined;
  const registrationOptionsError = numericEventId
    ? errorsByEvent[numericEventId]
    : null;
  const event =
    mockEvent ??
    (program && registrationOptions
      ? mapProgramToEvent(program, registrationOptions)
      : program
        ? mapProgramToEvent(program, {
            faculties: [],
            courses: [],
            teachers: [],
          })
        : undefined);
  const isProgramLoading = numericEventId !== null && isLoading && !program;
  const programError = numericEventId !== null ? error : null;

  return (
    <div className={styles.pageContainer}>
      <Stack spacing={3}>
        {isProgramLoading ? (
          <CircularProgress />
        ) : event ? (
          <>
            <EventDetailsCard event={event} />

            {program ? (
              <>
                <EventCommittee members={program.committee} />
                <EventJury sections={program.sections} />
              </>
            ) : null}
          </>
        ) : (
          <Alert severity="error">
            {programError ?? "Мероприятие не найдено"}
          </Alert>
        )}

        {event && programError ? (
          <Alert severity="error">{programError}</Alert>
        ) : null}
        {event && registrationOptionsError ? (
          <Alert severity="warning">{registrationOptionsError}</Alert>
        ) : null}
      </Stack>
    </div>
  );
};

export default EventPage;
