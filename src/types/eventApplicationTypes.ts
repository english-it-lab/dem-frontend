export interface EventApplicationData {
  fullName: string;
  email: string;
  faculty: string;
  course: string;
  teacher: string;
  presentationSection: string;
  presentationTopic: string;
  englishLevel?: string;
  needsTranslator?: boolean;
  hasTranslatorEducation?: boolean;
}

export interface IEventApplication {
  id: number;
  eventId: number;
  eventName: string | null;
  fullName: string;
  email: string;
  faculty: string | null;
  course: string | null;
  teacher: string | null;
  presentationSection: string | null;
  presentationTopic: string;
  englishLevel: string | null;
  needsTranslator: boolean;
  hasTranslatorEducation: boolean;
  createdAt: string | null;
}
