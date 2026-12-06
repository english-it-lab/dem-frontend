import axios from "axios";

import instance from "@/api/axios.api";
import type {
  EventApplicationData,
  EventParticipationType,
  IEventParticipation,
} from "@/types/eventApplicationTypes";

// TODO: бэкенд-ручка для подачи заявок на мероприятие ещё не реализована.
// Когда эндпоинт появится — заменить заглушку на реальный вызов через
// `instance.post(`/events/${eventId}/applications`, data)` (см. sectionService.ts).
export const submitEventApplication = async (
  eventId: string,
  data: EventApplicationData,
): Promise<void> => {
  console.info("Заявка на мероприятие (заглушка):", { eventId, data });

  await new Promise<void>((resolve) => setTimeout(resolve, 800));
};

export const getEventApplicationErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return "Не удалось отправить заявку. Попробуйте позже.";
  }

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    return "Проверьте корректность заполнения формы.";
  }

  return "Сервер недоступен. Попробуйте отправить заявку позже.";
};

type EventParticipationApiResponse = {
  id: number;
  type: EventParticipationType;
  event_id: number | null;
  event_name: string | null;
  presentation_topic: string | null;
  presentation_section: string | null;
  english_level: string | null;
  needs_translator: boolean;
  created_at: string | null;
};

const mapEventParticipationFromApi = (
  data: EventParticipationApiResponse,
): IEventParticipation => ({
  id: data.id,
  type: data.type,
  eventId: data.event_id,
  eventName: data.event_name,
  presentationTopic: data.presentation_topic,
  presentationSection: data.presentation_section,
  englishLevel: data.english_level,
  needsTranslator: data.needs_translator,
  createdAt: data.created_at,
});

export const getMyEventApplications = async (): Promise<
  IEventParticipation[]
> => {
  const response = await instance.post<EventParticipationApiResponse[]>(
    "/person/applications",
  );

  return response.data.map(mapEventParticipationFromApi);
};
