import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { useAppDispatch } from "@/hooks/redux_hooks";
import {
  fetchCertificates,
  fetchRoster,
  previewCertificate,
  publishResults,
} from "@/slices/certificateSlice";
import type {
  CertificateEvent,
  CertificateMember,
  CertificateRoster,
  CertificateSettings,
  Place,
} from "@/types/certificateTypes";

import styles from "./Certificates.module.scss";

const resultLabels = [
  ["absent", "Отсутствовал(а)"],
  ["present", "Участие"],
  ["1", "1-е место"],
  ["2", "2-е место"],
  ["3", "3-е место"],
];

function resultValue(member: CertificateMember) {
  if (member.attended === null) return "";
  if (!member.attended) return "absent";
  return member.place ? String(member.place) : "present";
}

function prizeWarning(members: CertificateMember[]) {
  const places = new Set(members.map((member) => member.place));
  const missing = [];
  if ((places.has(2) || places.has(3)) && !places.has(1)) missing.push("1-е");
  if (places.has(3) && !places.has(2)) missing.push("2-е");
  if (!missing.length) return null;
  const noun = missing.length === 1 ? "место" : "места";
  return `Призовые места должны идти подряд. Укажите ${missing.join(" и ")} ${noun}.`;
}

function RosterEditor({ id }: { id: number }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<CertificateRoster>();
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const task = dispatch(fetchRoster(id));
    task.then((result) => {
      if (fetchRoster.fulfilled.match(result)) setForm(result.payload);
      else if (!result.meta.aborted) setError(result.payload);
    });
    return () => task.abort();
  }, [id, dispatch]);

  if (!form)
    return error ? (
      <Alert severity="error">{error}</Alert>
    ) : (
      <CircularProgress aria-label="Загрузка списка" />
    );
  const locked = !!form.published_at;
  const present = form.members.filter((m) => m.attended);
  const warning = locked ? null : prizeWarning(present);
  const missing = form.members.filter((m) => m.attended === null).length;
  const settings: CertificateSettings = {
    template: form.template,
    organization: form.organization,
    venue: form.venue,
    event_time: form.event_time,
  };

  function update(member: CertificateMember, value: string) {
    setError(undefined);
    setForm(
      (current) =>
        current && {
          ...current,
          members: current.members.map((row) =>
            row.person_id !== member.person_id
              ? row
              : {
                  ...row,
                  attended: value !== "absent",
                  place: ["1", "2", "3"].includes(value)
                    ? (Number(value) as Place)
                    : null,
                },
          ),
        },
    );
  }

  async function showPreview(member: CertificateMember) {
    setBusy(true);
    setError(undefined);
    const result = await dispatch(
      previewCertificate({
        id,
        data: { ...settings, person_id: member.person_id, place: member.place },
      }),
    );
    if (previewCertificate.rejected.match(result)) setError(result.payload);
    setBusy(false);
  }

  async function publish() {
    if (!form || busy || warning) return;
    setBusy(true);
    setConfirm(false);
    const decisions = form.members.map(({ person_id, attended, place }) => ({
      person_id,
      attended,
      place,
    }));
    const result = await dispatch(
      publishResults({ id, data: { ...settings, decisions } }),
    );
    if (publishResults.fulfilled.match(result)) {
      const refreshed = await dispatch(fetchRoster(id));
      if (fetchRoster.fulfilled.match(refreshed)) setForm(refreshed.payload);
      else setError("Итоги подтверждены. Обновите страницу для просмотра.");
      await dispatch(fetchCertificates());
    } else {
      setError(result.payload);
      setBusy(false);
    }
  }

  return (
    <Stack spacing={2}>
      {locked ? (
        <Alert severity="success">
          Итоги подтверждены{" "}
          {new Date(form.published_at!).toLocaleDateString("ru-RU")}. Выдано
          сертификатов — {present.length}.
        </Alert>
      ) : (
        <Typography>
          Отметьте присутствие каждого человека. Если жюри присудило место,
          выберите его вместо «Участие». Участник получит один документ.
        </Typography>
      )}
      <Typography fontWeight={600}>
        {form.event_date?.split("-").reverse().join(".") ?? "Дата не указана"} ·
        Альбомный формат A4
      </Typography>
      <div className={styles.fields}>
        <TextField
          select
          label="Образец"
          disabled={locked || busy}
          value={form.template}
          onChange={(e) =>
            setForm({
              ...form,
              template: e.target.value as CertificateSettings["template"],
            })
          }
        >
          <MenuItem value="azure">Лазурь</MenuItem>
          <MenuItem value="emerald">Изумруд</MenuItem>
          <MenuItem value="classic">Классика · золото</MenuItem>
        </TextField>
        <TextField
          type="time"
          label="Время"
          slotProps={{ inputLabel: { shrink: true } }}
          disabled={locked || busy}
          value={form.event_time}
          onChange={(e) => setForm({ ...form, event_time: e.target.value })}
        />
        <TextField
          label="Организация"
          disabled={locked || busy}
          value={form.organization}
          slotProps={{ htmlInput: { maxLength: 160 } }}
          onChange={(e) => setForm({ ...form, organization: e.target.value })}
        />
        <TextField
          label="Место проведения"
          disabled={locked || busy}
          value={form.venue}
          slotProps={{ htmlInput: { maxLength: 255 } }}
          onChange={(e) => setForm({ ...form, venue: e.target.value })}
        />
      </div>
      {!form.event_date && (
        <Alert severity="warning">
          Укажите дату в настройках мероприятия перед выдачей.
        </Alert>
      )}
      {form.members.length === 0 && (
        <Alert severity="info">Нет зарегистрированных пользователей.</Alert>
      )}
      {form.members.map((member) => (
        <div key={member.person_id} className={styles.member}>
          <Typography fontWeight={600}>
            {member.recipient ||
              `Пользователь №${member.person_id} · ФИО не заполнено`}
          </Typography>
          <TextField
            select
            label="Результат"
            size="small"
            disabled={locked || busy}
            value={resultValue(member)}
            onChange={(e) => update(member, e.target.value)}
            slotProps={{
              select: {
                SelectDisplayProps: {
                  "aria-label": `Результат — ${member.recipient}`,
                },
              },
            }}
          >
            {resultLabels.map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          {!locked && (
            <Button
              disabled={
                busy ||
                !member.attended ||
                !member.recipient ||
                !form.event_date
              }
              onClick={() => showPreview(member)}
            >
              Образец PDF
            </Button>
          )}
        </div>
      ))}
      {error && <Alert severity="error">{error}</Alert>}
      {!locked && form.members.length > 0 && (
        <>
          <Typography>
            К выдаче — {present.length}. Без отметки — {missing}.
          </Typography>
          {warning && <Alert severity="warning">{warning}</Alert>}
          <Button
            variant="contained"
            disabled={
              busy ||
              !!warning ||
              !!missing ||
              !form.event_date ||
              present.some((m) => !m.recipient)
            }
            onClick={() => setConfirm(true)}
          >
            Проверить и подтвердить
          </Button>
          <Dialog open={confirm} onClose={() => setConfirm(false)}>
            <DialogTitle>Подтвердить итоги?</DialogTitle>
            <DialogContent>
              <Typography fontWeight={600}>{form.event_name}</Typography>
              <Typography>
                Сертификатов — {present.length}, из них с местом —{" "}
                {present.filter((m) => m.place).length}. Отсутствовали —{" "}
                {form.members.length - present.length}.
              </Typography>
              <Alert severity="warning" sx={{ mt: 2 }}>
                Документы сразу станут доступны участникам. Изменить результаты
                и образец после подтверждения нельзя.
              </Alert>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirm(false)}>Назад</Button>
              <Button variant="contained" onClick={publish}>
                Подтвердить итоги
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Stack>
  );
}

export default function CertificateOrganizer({
  events,
}: {
  events: CertificateEvent[];
}) {
  const [id, setId] = useState<number | "">("");
  return (
    <Stack spacing={2}>
      <Divider />
      <Typography component="h2" variant="h5">
        Выдача сертификатов
      </Typography>
      <TextField
        select
        fullWidth
        label="Ваше мероприятие"
        value={id}
        onChange={(e) => setId(Number(e.target.value))}
      >
        {events.map((event) => (
          <MenuItem key={event.event_id} value={event.event_id}>
            {event.event_name}
            {event.published_at ? " · Итоги подтверждены" : ""}
          </MenuItem>
        ))}
      </TextField>
      {id !== "" && <RosterEditor key={id} id={id} />}
    </Stack>
  );
}
