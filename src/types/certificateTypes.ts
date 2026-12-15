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
