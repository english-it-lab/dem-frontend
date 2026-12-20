import axios from "axios";

import instance from "@/api/axios.api";
import type { IUser } from "@/interfaces/userInterface";
import type {
  authData,
  LoginResponse,
  PersonDto,
  PersonUpdateData,
  RequestCodeData,
} from "@/types/authorizationTypes";

export const requestCodeService = async (
  data: RequestCodeData,
): Promise<void> => {
  await instance.post<void>("/auth/request-code", {
    email: data.email,
  });
};

export const authService = async (data: authData): Promise<LoginResponse> => {
  const response = await instance.post<LoginResponse>("/auth/login", {
    email: data.email,
    code: data.code,
  });

  return response.data;
};

const mapPersonToUser = (person: PersonDto): IUser => ({
  id: String(person.id),
  firstname: person.first_name ?? "",
  lastname: person.last_name ?? "",
  email: person.email ?? "",
  phone: person.phone ?? "",
  currentRole: person.position ?? person.title ?? "",
});

export const getCurrentPerson = async (): Promise<IUser> => {
  const response = await instance.get<PersonDto>("/person/me");

  return mapPersonToUser(response.data);
};

export const updateCurrentPerson = async (
  data: PersonUpdateData,
): Promise<IUser> => {
  const response = await instance.patch<PersonDto>("/person/", data);

  return mapPersonToUser(response.data);
};

export const getPersonErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return "Не удалось сохранить профиль. Попробуйте позже.";
  }

  if (error.response?.status === 401) {
    return "Сессия истекла. Войдите снова.";
  }

  if (error.response?.status === 409) {
    return "Профиль не найден.";
  }

  if (error.response?.status === 422) {
    return "Проверьте корректность введённых данных.";
  }

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  return "Не удалось сохранить профиль. Попробуйте позже.";
};

export const getAuthErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return "Не удалось выполнить запрос. Попробуйте позже.";
  }

  if (error.response?.status === 401) {
    return "Неверный или просроченный код.";
  }

  if (error.response?.status === 422) {
    return "Проверьте корректность заполнения формы.";
  }

  if (error.response?.status === 500) {
    return "Не удалось отправить код. Проверьте настройки почты.";
  }

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    return "Проверьте корректность заполнения формы.";
  }

  return "Сервер авторизации недоступен. Попробуйте позже.";
};
