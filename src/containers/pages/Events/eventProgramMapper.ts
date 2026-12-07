import type { IEvent } from "@/interfaces/eventInterface";
import type { EventProgram } from "@/types/eventProgramTypes";
import type { EventRegistrationOptions } from "@/types/eventRegistrationOptionsTypes";

const DEFAULT_REGISTRATION_FIELDS: IEvent["registrationFields"] = {
  faculties: [],
  courses: [],
  teachers: [],
  presentationSections: ["Общая секция"],
};

const parseDate = (value: string) => {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

  return new Date(isDateOnly ? `${value}T00:00:00` : value);
};

const formatEventDate = (value: string | null) => {
  if (!value) return "Дата уточняется";

  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const formatEventTime = (value: string | null) => {
  if (!value) return "Время уточняется";

  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const normalizeEventType = (value: string | null): IEvent["type"] => {
  const normalizedValue = value?.trim().toLowerCase();

  if (normalizedValue === "seminar" || normalizedValue === "семинар") {
    return "seminar";
  }

  if (
    normalizedValue === "roundtable" ||
    normalizedValue === "round table" ||
    normalizedValue === "круглый стол"
  ) {
    return "roundTable";
  }

  return "conference";
};

const getEventTime = (program: EventProgram) => {
  const sectionTimes = program.sections
    .map((section) => section.time)
    .filter((time): time is string => Boolean(time))
    .sort((timeA, timeB) => {
      const dateA = parseDate(timeA).getTime();
      const dateB = parseDate(timeB).getTime();

      if (Number.isNaN(dateA)) return 1;
      if (Number.isNaN(dateB)) return -1;

      return dateA - dateB;
    });

  return formatEventTime(sectionTimes[0] ?? null);
};

const getEventLocation = (program: EventProgram) => {
  const { venue } = program.event;
  const parts = [venue.city, venue.street, venue.building].filter(
    (part): part is string => Boolean(part),
  );

  return parts.length > 0 ? parts.join(", ") : "Место уточняется";
};

export const mapProgramToEvent = (
  program: EventProgram,
  options: EventRegistrationOptions,
): IEvent => {
  const sections = program.sections
    .map((section) => section.name)
    .filter(Boolean);
  const presentationSections =
    sections.length > 0
      ? sections
      : DEFAULT_REGISTRATION_FIELDS.presentationSections;

  return {
    id: String(program.event.id),
    name: program.event.name?.trim() || "Мероприятие",
    type: normalizeEventType(program.event.type),
    date: formatEventDate(program.event.date),
    time: getEventTime(program),
    location: getEventLocation(program),
    description: "Описание мероприятия будет добавлено позже.",
    sections,
    registrationFields: {
      ...DEFAULT_REGISTRATION_FIELDS,
      faculties: options.faculties.map((option) => option.value),
      courses: [...new Set(options.courses.map((option) => option.value))],
      teachers: options.teachers.map((option) => option.value),
      presentationSections,
    },
  };
};
