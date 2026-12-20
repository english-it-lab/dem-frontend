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
  phone?: string | null;
};

export type PersonUpdateData = {
  first_name: string;
  last_name: string;
  email: string;
  // Телефон пока отсутствует в основной схеме people (есть только в ветке
  // feat/update-person-fields), поэтому фронтенд не отправляет его как
  // обязательное поле. Когда бэкенд добавит поле phone, его можно включить.
};

export type RequestCodeData = {
  email: string;
};
