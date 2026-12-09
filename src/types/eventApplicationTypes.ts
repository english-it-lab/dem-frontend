export interface EventApplicationData {
  fullName: string;
  email: string;
  facultyId: number;
  courseId: number;
  teacher: string;
  presentationSection: string;
  presentationTopic: string;
  englishLevel?: string;
  needsTranslator?: boolean;
  hasTranslatorEducation?: boolean;
}

export type EventParticipationType = "application" | "participant";

export interface IEventParticipation {
  id: number;
  type: EventParticipationType;
  eventId: number | null;
  eventName: string | null;
  presentationTopic: string | null;
  presentationSection: string | null;
  englishLevel: string | null;
  needsTranslator: boolean;
  createdAt: string | null;
}
