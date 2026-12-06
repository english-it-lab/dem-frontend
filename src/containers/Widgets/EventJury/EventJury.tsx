import { useId } from "react";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

import type {
  ProgramJuryMember,
  ProgramSection,
} from "@/types/eventProgramTypes";

import styles from "./EventJury.module.scss";

type EventJuryProps = {
  sections: ProgramSection[];
};

type AggregatedJuryMember = ProgramJuryMember & {
  sections: string[];
};

const getJuryDetails = (jury: ProgramJuryMember) => {
  const details = [
    jury.degree,
    jury.title,
    jury.position,
    jury.workplace && jury.workplace !== jury.position ? jury.workplace : null,
    jury.university && jury.university !== jury.workplace
      ? jury.university
      : null,
  ].filter((detail): detail is string => Boolean(detail));

  return details.join(", ");
};

const aggregateJury = (sections: ProgramSection[]) => {
  const juryBySection = new Map<number, AggregatedJuryMember>();

  sections.forEach((section) => {
    section.juries.forEach((jury) => {
      const existingJury = juryBySection.get(jury.id);

      if (existingJury) {
        if (!existingJury.sections.includes(section.name)) {
          existingJury.sections.push(section.name);
        }

        return;
      }

      juryBySection.set(jury.id, {
        ...jury,
        sections: [section.name],
      });
    });
  });

  return Array.from(juryBySection.values()).sort((juryA, juryB) => {
    if (juryA.is_chairman !== juryB.is_chairman) {
      return juryA.is_chairman ? -1 : 1;
    }

    return juryA.full_name.localeCompare(juryB.full_name, "ru");
  });
};

const EventJury = ({ sections }: EventJuryProps) => {
  const titleId = useId();
  const jury = aggregateJury(sections);

  return (
    <Card
      component="section"
      elevation={0}
      aria-labelledby={titleId}
      className={styles.juryCard}
    >
      <CardContent>
        <Typography id={titleId} variant="h5" component="h2" gutterBottom>
          Жюри
        </Typography>

        {jury.length === 0 ? (
          <Typography color="text.secondary">
            Состав жюри пока не указан.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {jury.map((member) => {
              const details = getJuryDetails(member);

              return (
                <Box key={member.id} className={styles.member}>
                  <Box className={styles.memberHeader}>
                    <Typography
                      variant="subtitle1"
                      component="span"
                      className={styles.memberName}
                    >
                      {member.full_name || "ФИО не указано"}
                    </Typography>

                    {member.is_chairman ? (
                      <Chip
                        label="Председатель жюри"
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    ) : null}
                  </Box>

                  {details ? (
                    <Typography variant="body2" color="text.secondary">
                      {details}
                    </Typography>
                  ) : null}

                  {member.sections.length > 0 ? (
                    <Box className={styles.sections}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        component="span"
                      >
                        Секции:
                      </Typography>

                      {member.sections.map((section) => (
                        <Chip key={section} label={section} size="small" />
                      ))}
                    </Box>
                  ) : null}
                </Box>
              );
            })}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default EventJury;
