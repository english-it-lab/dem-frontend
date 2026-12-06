export type authData = {
  email: string;
  code: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
};

export type PersonDto = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  middle_name: string | null;
  email: string | null;
  title: string | null;
  degree: string | null;
  position: string | null;
  workplace: string | null;
  tg_name: string | null;
};

export type RequestCodeData = {
  email: string;
};
