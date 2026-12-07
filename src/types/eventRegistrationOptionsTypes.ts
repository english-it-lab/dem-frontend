export interface EventRegistrationOption {
  id: number;
  value: string;
  label: string;
}

export interface EventRegistrationOptions {
  faculties: EventRegistrationOption[];
  courses: EventRegistrationOption[];
  teachers: EventRegistrationOption[];
}

export interface EventRegistrationOptionsUpdate {
  faculty_ids: number[];
  course_ids: number[];
  teacher_ids: number[];
}
