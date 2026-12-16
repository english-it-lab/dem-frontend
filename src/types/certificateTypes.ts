export type CertificateEvent = {
  event_id: number;
  event_name: string;
  event_date: string | null;
  published_at: string | null;
};

export type Place = 1 | 2 | 3 | null;
export type CertificateDashboard = {
  documents: (CertificateEvent & {
    reason: string | null;
    place: Place;
    jury_name: string | null;
  })[];
  managed_events: CertificateEvent[];
};

export type CertificateSettings = {
  organization: string;
  template:
    | "azure"
    | "emerald"
    | "classic"
    | "imperial"
    | "wine"
    | "graphite"
    | "violet";
  frame: "classic" | "ornate" | "minimal" | "none";
  event_time: string;
  venue: string;
};

export type CertificateMember = {
  person_id: number;
  recipient: string;
  attended: boolean | null;
  place: Place;
  jury_name: string | null;
};

type CertificateJuror = { id: number; name: string };

export type CertificateRoster = CertificateEvent &
  CertificateSettings & {
    members: CertificateMember[];
    jurors: CertificateJuror[];
  };

export type Publication = CertificateSettings & {
  decisions: (Pick<CertificateMember, "person_id" | "attended" | "place"> & {
    jury_id: number | null;
  })[];
};

export type Preview = CertificateSettings &
  Pick<CertificateMember, "person_id" | "place"> & { jury_id: number | null };
