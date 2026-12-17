import { useMemo } from "react";
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Slider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export type Criterion =
  | {
      id: string;
      type: "score";
      label: string;
      description?: string;
      min: number;
      max: number;
    }
  | { id: string; type: "boolean"; label: string; description?: string }
  | { id: string; type: "text"; label: string; description?: string };

export type CriteriaValues = Record<string, number | boolean | string>;

type Props = {
  criteria: Criterion[];
  value?: CriteriaValues;
  onChange: (values: CriteriaValues) => void;
  showResult?: boolean;
};

const CriteriaForm = ({ criteria, value, onChange, showResult }: Props) => {
  const values = value ?? {};

  const average = useMemo(() => {
    const scores = criteria
      .filter(
        (c): c is Extract<Criterion, { type: "score" }> => c.type === "score",
      )
      .map((c) => values[c.id])
      .filter((v): v is number => typeof v === "number");

    if (scores.length === 0) return null;
    const sum = scores.reduce((acc, v) => acc + v, 0);
    return Math.round((sum / scores.length) * 10) / 10;
  }, [criteria, values]);

  const setField = (id: string, v: number | boolean | string) => {
    onChange({ ...values, [id]: v });
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h6">Критерии оценивания</Typography>

      {criteria.map((c) => {
        if (c.type === "score") {
          const current =
            typeof values[c.id] === "number" ? (values[c.id] as number) : c.min;
          return (
            <Box key={c.id}>
              <Typography variant="h5">{c.label}</Typography>
              {c.description ? (
                <Typography variant="h6" color="text.secondary" display="block">
                  {c.description}
                </Typography>
              ) : null}
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                sx={{ pl: 3 }}
              >
                <Slider
                  min={c.min}
                  max={c.max}
                  value={current}
                  onChange={(_, v) => setField(c.id, v as number)}
                  sx={{ flex: 1 }}
                />
                <Typography variant="body2" sx={{ minWidth: 40 }}>
                  {current}
                </Typography>
              </Stack>
            </Box>
          );
        }

        if (c.type === "boolean") {
          return (
            <FormControl key={c.id}>
              <FormLabel>{c.label}</FormLabel>
              {c.description ? (
                <Typography variant="caption" color="text.secondary">
                  {c.description}
                </Typography>
              ) : null}
              <RadioGroup
                row
                value={values[c.id] === undefined ? "" : String(values[c.id])}
                onChange={(e) => setField(c.id, e.target.value === "true")}
              >
                <FormControlLabel value="true" control={<Radio />} label="Да" />
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="Нет"
                />
              </RadioGroup>
            </FormControl>
          );
        }

        return (
          <TextField
            key={c.id}
            label={c.label}
            multiline
            minRows={3}
            helperText={c.description}
            value={
              typeof values[c.id] === "string" ? (values[c.id] as string) : ""
            }
            onChange={(e) => setField(c.id, e.target.value)}
          />
        );
      })}

      {showResult ? (
        <Box sx={{ pt: 1 }}>
          <Typography variant="h4" component="p">
            Итоговый балл:{" "}
            <Box component="span" sx={{ fontWeight: 700 }}>
              {average === null ? "—" : average}
            </Box>{" "}
          </Typography>
        </Box>
      ) : null}
    </Stack>
  );
};

export default CriteriaForm;
