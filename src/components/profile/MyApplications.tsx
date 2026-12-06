import { useEffect } from "react";
import {
  Alert,
  Box,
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

import styles from "./MyApplications.module.scss";

const formatDate = (value: string | null) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("ru-RU");
};

const MyApplications = () => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector(
    (state) => state.eventApplicationsReducer,
  );

  useEffect(() => {
    void dispatch(fetchMyEventApplications());
  }, [dispatch]);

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
          {items.map((application) => (
            <ListItem key={application.id} className={styles.item}>
              <Box className={styles.itemHeader}>
                <Typography variant="subtitle1" className={styles.eventName}>
                  {application.eventName ??
                    `Мероприятие №${application.eventId}`}
                </Typography>
                <Typography variant="caption">
                  {formatDate(application.createdAt)}
                </Typography>
              </Box>
              <Typography variant="body2">
                Тема: {application.presentationTopic}
              </Typography>
              {application.englishLevel && (
                <Typography variant="body2">
                  Уровень английского: {application.englishLevel}
                </Typography>
              )}
              <Typography variant="body2">
                Переводчик: {application.needsTranslator ? "нужен" : "не нужен"}
              </Typography>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default MyApplications;
