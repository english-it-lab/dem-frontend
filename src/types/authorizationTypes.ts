import type { IUser } from "@/interfaces/userInterface";

export type registerData = {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
};

export type authData = {
  email: string;
  password: string;
};

export type AuthentificationResponseDto = {
  access_token: string;
  user: IUser;
};

export type RequestCodeData = {
  email: string;
};
