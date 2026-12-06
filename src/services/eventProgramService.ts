import instance from "@/api/axios.api";
import type { EventProgram } from "@/types/eventProgramTypes";

export const getEventProgram = async (eventId: number) => {
  const response = await instance.get<EventProgram>(
    `/events/${eventId}/program/json`,
  );

  return response.data;
};
