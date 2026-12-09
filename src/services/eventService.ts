import instance from "@/api/axios.api";
import type { EventListResponse } from "@/types/eventTypes";

export const getEvents = async () => {
  const response = await instance.get<EventListResponse>("/events/");

  return response.data;
};
