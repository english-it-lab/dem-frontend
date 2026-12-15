export type CertificateEvent = {
  event_id: number;
  event_name: string;
  event_date: string | null;
  published_at: string | null;
};

export type Place = 1 | 2 | 3 | null;
export type CertificateDashboard = {
  documents: (CertificateEvent & { reason: string | null; place: Place })[];
  managed_events: CertificateEvent[];
};

export type CertificateSettings = {
  organization: string;
  template: "azure" | "emerald" | "classic";
  event_time: string;
  venue: string;
};

export type CertificateMember = {
  person_id: number;
  recipient: string;
  attended: boolean | null;
  place: Place;
};

export type CertificateRoster = CertificateEvent &
  CertificateSettings & {
    members: CertificateMember[];
  };

export type Publication = CertificateSettings & {
  decisions: Omit<CertificateMember, "recipient">[];
};

export type Preview = CertificateSettings &
  Pick<CertificateMember, "person_id" | "place">;
