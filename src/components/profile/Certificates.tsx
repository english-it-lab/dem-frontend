import { useEffect, useState } from "react";
import DownloadIcon from "@mui/icons-material/Download";
import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { useAppDispatch, useAppSelector } from "@/hooks/redux_hooks";
import { fetchCertificates, saveCertificate } from "@/slices/certificateSlice";

import CertificateOrganizer from "./CertificateOrganizer";
import styles from "./Certificates.module.scss";

function Download({ eventId }: { eventId: number }) {
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string>();
  const [task, setTask] = useState<{ abort: () => void }>();
  useEffect(() => () => task?.abort(), [task]);
  async function download() {
    setError(undefined);
    const action = dispatch(saveCertificate(eventId));
    setTask(action);
    const result = await action;
    if (saveCertificate.rejected.match(result)) setError(result.payload);
    setTask(undefined);
  }
  return (
    <Stack spacing={1}>
      <Button
        variant="contained"
        startIcon={<DownloadIcon />}
        onClick={download}
        disabled={!!task}
      >
        {task ? "Загрузка…" : "Скачать PDF"}
      </Button>
      {error && <Alert severity="error">{error}</Alert>}
    </Stack>
  );
}

export default function Certificates() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.userReducer.user);
  const { data, error, requestId } = useAppSelector(
    (s) => s.certificateReducer,
  );
  useEffect(() => {
    if (!user || user.id === "local-admin") return;
    const task = dispatch(fetchCertificates());
    return () => task.abort();
  }, [dispatch, user]);
  if (user?.id === "local-admin")
    return (
      <Alert severity="info">
        Личные документы доступны только после входа в аккаунт. Сейчас включён
        локальный деморежим.
      </Alert>
    );
  return (
    <Stack spacing={2} className={styles.container} key={user?.id}>
      <Typography variant="h5" component="h2">
        Сертификаты
      </Typography>
      {requestId && <CircularProgress aria-label="Загрузка документов" />}
      {error && (
        <Alert
          severity="error"
          action={
            <Button onClick={() => dispatch(fetchCertificates())}>
              Повторить
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {data?.documents.length === 0 && (
        <Typography>У вас пока нет мероприятий с документами.</Typography>
      )}
      {data?.documents.map((doc) => (
        <Paper variant="outlined" key={doc.event_id} className={styles.card}>
          <Stack spacing={0.75}>
            <Typography variant="h6" component="h3">
              {doc.event_name}
            </Typography>
            {doc.event_date && (
              <Typography color="text.secondary">
                {doc.event_date.split("-").reverse().join(".")}
              </Typography>
            )}
            {doc.reason ? (
              <Typography color="text.secondary">{doc.reason}</Typography>
            ) : (
              <Typography color="primary" fontWeight={600}>
                {doc.place
                  ? `Сертификат за ${doc.place}-е место`
                  : "Сертификат участия"}
              </Typography>
            )}
            {!doc.reason && doc.jury_name && (
              <Typography color="text.secondary">
                Член жюри — {doc.jury_name}
              </Typography>
            )}
          </Stack>
          {!doc.reason && <Download eventId={doc.event_id} />}
        </Paper>
      ))}
      {data && data.managed_events.length > 0 && (
        <CertificateOrganizer events={data.managed_events} />
      )}
    </Stack>
  );
}
