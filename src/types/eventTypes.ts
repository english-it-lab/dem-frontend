type EventVenueResponse = {
  id: number;
  city: string | null;
  street: string | null;
  building: string | null;
};

type EventSectionResponse = {
  id: number;
  name: string;
};

export type EventResponse = {
  id: number;
  venue_id: number | null;
  organizer_id: number | null;
  name: string | null;
  type: string | null;
  /** Calendar date in YYYY-MM-DD format. */
  event_date: string | null;
  venue: EventVenueResponse | null;
  sections: EventSectionResponse[];
};

/** Response body for GET /api/v1/events/. */
export type EventListResponse = EventResponse[];
