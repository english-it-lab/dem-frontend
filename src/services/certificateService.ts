import axios from "axios";

import instance from "@/api/axios.api";
import type {
  CertificateDashboard,
  CertificateRoster,
  Preview,
  Publication,
} from "@/types/certificateTypes";

export async function getCertificates(signal: AbortSignal) {
  return (
    await instance.get<CertificateDashboard>("/certificates/me", { signal })
  ).data;
}

export async function getRoster(id: number, signal: AbortSignal) {
  return (
    await instance.get<CertificateRoster>(`/certificates/${id}/roster`, {
      signal,
    })
  ).data;
}

export async function publish(id: number, data: Publication) {
  await instance.post(`/certificates/${id}/publish`, data);
}

export async function preview(id: number, data: Preview, signal: AbortSignal) {
  const response = await instance.post<Blob>(
    `/certificates/${id}/preview`,
    data,
    { responseType: "blob", signal },
  );
  if (!signal.aborted) savePdf(response.data, "Образец.pdf");
}

export async function downloadCertificate(
  eventId: number,
  signal: AbortSignal,
) {
  const { data } = await instance.get<Blob>(
    `/certificates/${eventId}/download`,
    { responseType: "blob", signal },
  );
  if (signal.aborted) return;
  savePdf(data, `Сертификат-${eventId}.pdf`);
}

function savePdf(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function certificateError(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401)
      return "Войдите в аккаунт для доступа к документам.";
    let data = error.response?.data;
    if (data instanceof Blob) {
      try {
        data = JSON.parse(await data.text());
      } catch {
        data = null;
      }
    }
    if (typeof data?.detail === "string") return data.detail;
  }
  return "Не удалось выполнить запрос. Проверьте соединение и попробуйте ещё раз.";
}
