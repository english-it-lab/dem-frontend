import axios from "axios";

import instance from "@/api/axios.api";
import type {
  EventApplicationData,
  IEventApplication,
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

type EventApplicationApiResponse = {
  id: number;
  event_id: number;
  event_name: string | null;
  full_name: string;
  email: string;
  faculty: string | null;
  course: string | null;
  teacher: string | null;
  presentation_section: string | null;
  presentation_topic: string;
  english_level: string | null;
  needs_translator: boolean;
  has_translator_education: boolean;
  created_at: string | null;
};

const mapEventApplicationFromApi = (
  data: EventApplicationApiResponse,
): IEventApplication => ({
  id: data.id,
  eventId: data.event_id,
  eventName: data.event_name,
  fullName: data.full_name,
  email: data.email,
  faculty: data.faculty,
  course: data.course,
  teacher: data.teacher,
  presentationSection: data.presentation_section,
  presentationTopic: data.presentation_topic,
  englishLevel: data.english_level,
  needsTranslator: data.needs_translator,
  hasTranslatorEducation: data.has_translator_education,
  createdAt: data.created_at,
});

export const getMyEventApplications = async (): Promise<
  IEventApplication[]
> => {
  const response = await instance.get<EventApplicationApiResponse[]>(
    "/events/applications/mine",
  );

  return response.data.map(mapEventApplicationFromApi);
};
