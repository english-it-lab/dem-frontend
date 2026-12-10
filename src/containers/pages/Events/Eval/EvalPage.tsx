import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import CriteriaForm, {
  type Criterion,
  type CriteriaValues,
} from "./CriteriaForm";
import { mockWorksByEvent } from "@/constants/mockWork";
import styles from "./EvalPage.module.scss";

const DEFAULT_CRITERIA: Criterion[] = [
  {
    id: "organization",
    type: "score",
    label: "Organization",
    description: "Оценивается логичность и целостность выступления", 
    min: 0,
    max: 4,
  },
  {
    id: "content",
    type: "score",
    label: "Content",
    description: "Оценивается уровень понимания темы выступающим",
    min: 0,
    max: 4,
  },
  {
    id: "visualization",
    type: "score",
    label: "Visuals",
    description: "Оценивается оформление презентации",
    min: 0,
    max: 4,
  },
  {
    id: "mechanics",
    type: "score",
    label: "Mechanics",
    description: "Оценивается правильность речи",
    min: 0,
    max: 4,
  },
  {
    id: "delivery",
    type: "score",
    label: "Delivery",
    description: "Оценивается уверенность и выразительность презентации",
    min: 0,
    max: 4,
  },
  {
    id: "comment",
    type: "text",
    label: "Комментарий",
  },
];

const SCORE_CRITERIA_IDS = [
  "organization",
  "content",
  "visualization",
  "mechanics",
  "delivery",
] as const;

const EvaluationPage = () => {
  const { eventId, workId } = useParams<{
    eventId: string;
    workId?: string;
  }>();
  const navigate = useNavigate();

  const works = useMemo(
    () => (eventId ? mockWorksByEvent(eventId) : []),
    [eventId],
  );

  const currentWork = works.find((w) => String(w.id) === workId);
  const currentIndex = currentWork
    ? works.findIndex((w) => w.id === currentWork.id)
    : -1;

  const [drafts, setDrafts] = useState<Record<number, CriteriaValues>>({});
  const [saving, setSaving] = useState(false);
  
  
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setShowResult(false);
  }, [workId]);

  useEffect(() => {
    if (!eventId || currentWork || works.length === 0) return;
    navigate(`/event/${eventId}/eval/${works[0].id}`, { replace: true });
  }, [eventId, currentWork, works, navigate]);

  if (!eventId) {
    return (
      <div className={styles.pageContainer}>
        <Alert severity="error">Некорректный адрес страницы</Alert>
      </div>
    );
  }

  const evaluatedCount = Object.keys(drafts).length;

  const handleChange = (values: CriteriaValues) => {
    if (!currentWork) return;
    setDrafts((prev) => ({ ...prev, [currentWork.id]: values }));
    setShowResult(false);
  };
  const handleSave = async () => { 
    if (!currentWork) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
    } finally {
      setSaving(false);
    }
  };

  const goTo = (index: number) => {
    const w = works[index];
    if (!w || !eventId) return;
    navigate(`/event/${eventId}/eval/${w.id}`);
  };

  return (
    <div className={styles.pageContainer}>
      <Stack spacing={2}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography variant="h5">Оценивание работ</Typography>
            <Typography variant="body1" color="text.secondary">
              Оценено {evaluatedCount} из {works.length}
            </Typography>
          </Box>
          <Button variant="text" onClick={() => navigate(`/event/${eventId}`)}>
            К мероприятию
          </Button>
        </Stack>

        <div className={styles.layout}>
          <Paper variant="outlined" className={styles.sidebar}>
            <List dense disablePadding>
              {works.map((w) => {
                const isActive = currentWork?.id === w.id;
                const isDone = Boolean(drafts[w.id]);
                return (
                  <ListItemButton
                    key={w.id}
                    selected={isActive}
                    onClick={() => navigate(`/event/${eventId}/eval/${w.id}`)}
                  >
                    <ListItemText
                      primary={w.title}
                      secondary={isDone ? "Оценена" : "Не оценена"}
                    />
                  </ListItemButton>
                );
              })}
            </List>
            {works.length === 0 ? (
              <Box p={2}>
                <Typography variant="body1" color="text.secondary">
                  В секции пока нет работ
                </Typography>
              </Box>
            ) : null}
          </Paper>
            
          <Stack spacing={2} className={styles.content}>
            {currentWork ? (
              <>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h4">{currentWork.title}</Typography>
                  <Typography variant="h6" color="text.secondary">
                    Автор: {currentWork.author}
                  </Typography>
                </Paper>

                <Divider />

                <CriteriaForm
                  criteria={DEFAULT_CRITERIA}
                  value={drafts[currentWork.id]}
                  onChange={handleChange}
                  showResult={showResult}
                />

                <Button
                  variant="outlined"
                  onClick={() => setShowResult(true)}
                  >
                  Итог
                </Button>
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  
                  <Button
                    disabled={currentIndex <= 0}
                    onClick={() => goTo(currentIndex - 1)}
                  >
                    Назад
                  </Button>
                  <Button
                    variant="contained"
                    disabled={saving}
                    onClick={handleSave}
                  >
                    {saving ? "Сохранение..." : "Сохранить"}
                  </Button>
                  <Button
                    disabled={currentIndex >= works.length - 1}
                    onClick={() => goTo(currentIndex + 1)}
                  >
                    Далее
                  </Button>
                </Stack>
              </>
            ) : (
              <Alert severity="info">Выберите работу слева</Alert>
            )}
          </Stack>
        </div>
      </Stack>
    </div>
  );
};

export default EvaluationPage;