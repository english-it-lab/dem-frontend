import { useEffect } from "react";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  List,
  ListItem,
  Typography,
} from "@mui/material";

import { useAppDispatch, useAppSelector } from "@/hooks/redux_hooks";
import {
  clearEventApplicationsError,
  fetchMyEventApplications,
} from "@/slices/eventApplicationsSlice";
import type { IEventParticipation } from "@/types/eventApplicationTypes";

import styles from "./MyApplications.module.scss";

const formatDate = (value: string | null) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("ru-RU");
};

const TYPE_LABELS: Record<IEventParticipation["type"], string> = {
  application: "Заявка",
  participant: "Участник",
};

const MyApplications = () => {
  const dispatch = useAppDispatch();
  const { userId, items, isLoading, error } = useAppSelector(
    (state) => state.eventApplicationsReducer,
  );

  useEffect(() => {
    if (userId === null) return;

    void dispatch(fetchMyEventApplications());
  }, [dispatch, userId]);

  return (
    <Box className={styles.container}>
      <Typography variant="h5" className={styles.title}>
        Мои заявки
      </Typography>

      {error && (
        <Alert
          severity="error"
          onClose={() => dispatch(clearEventApplicationsError())}
        >
          {error}
        </Alert>
      )}

      {isLoading && (
        <Box className={styles.loading}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && items.length === 0 && (
        <Typography className={styles.empty}>
          У вас пока нет заявок на мероприятия.
        </Typography>
      )}

      {!isLoading && items.length > 0 && (
        <List className={styles.list}>
          {items.map((participation) => (
            <ListItem
              key={`${participation.type}-${participation.id}`}
              className={styles.item}
            >
              <Box className={styles.itemHeader}>
                <Typography variant="subtitle1" className={styles.eventName}>
                  {participation.eventName ??
                    `Мероприятие №${participation.eventId ?? "?"}`}
                </Typography>
                <Chip
                  size="small"
                  label={TYPE_LABELS[participation.type]}
                  variant="outlined"
                />
              </Box>
              <Typography variant="body2">
                Дата: {formatDate(participation.createdAt) || "—"}
              </Typography>
              {participation.presentationTopic && (
                <Typography variant="body2">
                  Тема: {participation.presentationTopic}
                </Typography>
              )}
              {participation.presentationSection && (
                <Typography variant="body2">
                  Секция: {participation.presentationSection}
                </Typography>
              )}
              {participation.englishLevel && (
                <Typography variant="body2">
                  Уровень английского: {participation.englishLevel}
                </Typography>
              )}
              {participation.type === "application" && (
                <Typography variant="body2">
                  Переводчик:{" "}
                  {participation.needsTranslator ? "нужен" : "не нужен"}
                </Typography>
              )}
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default MyApplications;
