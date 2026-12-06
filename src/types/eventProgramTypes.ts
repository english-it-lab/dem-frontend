export type ProgramVenue = {
  city?: string | null;
  street?: string | null;
  building?: string | null;
};

export type ProgramOrganizer = {
  full_name?: string | null;
  contact?: string | null;
};

export type ProgramEvent = {
  id: number;
  name: string | null;
  type: string | null;
  date: string | null;
  venue: ProgramVenue;
  organizer: ProgramOrganizer;
};

export type ProgramCommitteeMember = {
  id: number;
  full_name: string;
  role: string | null;
  committee_type: string | null;
  degree: string | null;
  title: string | null;
  position: string | null;
  workplace: string | null;
  sort_order: number;
};

export type ProgramJuryMember = {
  id: number;
  full_name: string;
  degree: string | null;
  title: string | null;
  position: string | null;
  workplace: string | null;
  university: string | null;
  is_chairman: boolean;
};

export type ProgramSection = {
  id: number;
  name: string;
  lecture_hall: string | null;
  time: string | null;
  section_type: string | null;
  time_limit: number | null;
  juries: ProgramJuryMember[];
};

export type EventProgram = {
  event: ProgramEvent;
  committee: ProgramCommitteeMember[];
  sections: ProgramSection[];
};
