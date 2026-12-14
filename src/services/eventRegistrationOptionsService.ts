import instance from "@/api/axios.api";
import type {
  EventRegistrationOptions,
  EventRegistrationOptionsUpdate,
} from "@/types/eventRegistrationOptionsTypes";

export const getEventRegistrationOptions = async (eventId: number) => {
  const response = await instance.get<EventRegistrationOptions>(
    `/events/${eventId}/registration-options`,
  );

  return response.data;
};

export const setEventRegistrationOptions = async (
  eventId: number,
  options: EventRegistrationOptionsUpdate,
) => {
  const response = await instance.put<EventRegistrationOptions>(
    `/events/${eventId}/registration-options`,
    options,
  );

  return response.data;
};
