export type EventResponse = {
  id: number;
  venue_id: number | null;
  organizer_id: number | null;
  name: string | null;
  type: string | null;
  /** Calendar date in YYYY-MM-DD format. */
  event_date: string | null;
};

/** Response body for GET /api/v1/events/. */
export type EventListResponse = EventResponse[];
