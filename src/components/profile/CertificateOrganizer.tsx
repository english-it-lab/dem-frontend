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

const palettes = [
  ["azure", "Лазурь"],
  ["emerald", "Изумруд"],
  ["classic", "Золото"],
  ["imperial", "Бордо"],
  ["wine", "Винный"],
  ["graphite", "Графит"],
  ["violet", "Фиолетовый"],
] as const satisfies readonly (readonly [
  CertificateSettings["template"],
  string,
])[];

const frames = [
  ["classic", "Двойная с ромбами"],
  ["ornate", "Орнаментальная"],
  ["minimal", "Тонкая линия"],
  ["none", "Без рамки"],
] as const satisfies readonly (readonly [
  CertificateSettings["frame"],
  string,
])[];

type EditableMember = CertificateMember & { jury_id?: number | null };
type EditableRoster = Omit<CertificateRoster, "members"> & {
  members: EditableMember[];
};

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
  const [form, setForm] = useState<EditableRoster>();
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
  const hasUnassignedPrizes = present.some((m) => m.place && !m.jury_id);
  const missing = form.members.filter((m) => m.attended === null).length;
  const settings: CertificateSettings = {
    template: form.template,
    frame: form.frame,
    organization: form.organization,
    venue: form.venue,
    event_time: form.event_time,
  };

  function update(member: CertificateMember, value: string) {
    setError(undefined);
    const place = ["1", "2", "3"].includes(value)
      ? (Number(value) as Place)
      : null;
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
                  place,
                  jury_id: place ? row.jury_id : null,
                },
          ),
        },
    );
  }

  async function showPreview(member: EditableMember) {
    setBusy(true);
    setError(undefined);
    const result = await dispatch(
      previewCertificate({
        id,
        data: {
          ...settings,
          person_id: member.person_id,
          place: member.place,
          jury_id: member.jury_id ?? null,
        },
      }),
    );
    if (previewCertificate.rejected.match(result)) setError(result.payload);
    setBusy(false);
  }

  async function publish() {
    if (!form || busy || warning) return;
    setBusy(true);
    setConfirm(false);
    const decisions = form.members.map(
      ({ person_id, attended, place, jury_id }) => ({
        person_id,
        attended,
        place,
        jury_id: jury_id ?? null,
      }),
    );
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
          label="Цвет"
          disabled={locked || busy}
          value={form.template}
          onChange={(e) =>
            setForm({
              ...form,
              template: e.target.value as CertificateSettings["template"],
            })
          }
        >
          {palettes.map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Рамка"
          disabled={locked || busy}
          value={form.frame}
          onChange={(e) =>
            setForm({
              ...form,
              frame: e.target.value as CertificateSettings["frame"],
            })
          }
        >
          {frames.map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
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
          <Stack spacing={0.5}>
            <Typography fontWeight={600}>
              {member.recipient ||
                `Пользователь №${member.person_id} · ФИО не заполнено`}
            </Typography>
            {member.jury_name && (
              <Typography color="text.secondary">
                Член жюри — {member.jury_name}
              </Typography>
            )}
          </Stack>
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
          {!locked && member.place && form.jurors.length > 0 && (
            <TextField
              className={styles.juror}
              select
              label="Член жюри"
              size="small"
              disabled={busy}
              value={member.jury_id ?? "none"}
              onChange={(e) => {
                const juryId =
                  e.target.value === "none" ? null : Number(e.target.value);
                setError(undefined);
                setForm(
                  (current) =>
                    current && {
                      ...current,
                      members: current.members.map((row) =>
                        row.person_id === member.person_id
                          ? { ...row, jury_id: juryId }
                          : row,
                      ),
                    },
                );
              }}
              slotProps={{
                select: {
                  SelectDisplayProps: {
                    "aria-label": `Член жюри — ${member.recipient}`,
                  },
                },
              }}
            >
              <MenuItem value="none">Не указывать</MenuItem>
              {form.jurors.map((juror) => (
                <MenuItem key={juror.id} value={juror.id}>
                  {juror.name}
                </MenuItem>
              ))}
            </TextField>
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
          {hasUnassignedPrizes && !form.jurors.length && (
            <Alert severity="info">
              На секциях мероприятия нет назначенных членов жюри с заполненным
              ФИО.
            </Alert>
          )}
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
              {hasUnassignedPrizes && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  Члены жюри указаны не для всех призёров. Продолжить выдачу?
                </Alert>
              )}
              <Alert severity="warning" sx={{ mt: 2 }}>
                Документы сразу станут доступны участникам. Изменить результаты
                и образец после подтверждения нельзя.
              </Alert>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirm(false)}>Назад</Button>
              <Button variant="contained" onClick={publish}>
                {hasUnassignedPrizes
                  ? "Продолжить выдачу"
                  : "Подтвердить итоги"}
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
