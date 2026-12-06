import { useId } from "react";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

import type { ProgramCommitteeMember } from "@/types/eventProgramTypes";

import styles from "./EventCommittee.module.scss";

type EventCommitteeProps = {
  members: ProgramCommitteeMember[];
};

const COMMITTEE_TYPE_LABELS: Record<string, string> = {
  organizing: "Организационный комитет",
  program: "Программный комитет",
};

const COMMITTEE_TYPE_ORDER = ["organizing", "program"];

const getCommitteeTypeKey = (committeeType: string | null) =>
  committeeType || "organizing";

const getCommitteeTypeLabel = (committeeType: string | null) => {
  const typeKey = getCommitteeTypeKey(committeeType);

  return COMMITTEE_TYPE_LABELS[typeKey] ?? typeKey;
};

const getCommitteeTypeOrder = (committeeType: string) => {
  const index = COMMITTEE_TYPE_ORDER.indexOf(committeeType);

  return index === -1 ? COMMITTEE_TYPE_ORDER.length : index;
};

const getMemberDetails = (member: ProgramCommitteeMember) => {
  const details = [
    member.degree,
    member.title,
    member.position,
    member.workplace && member.workplace !== member.position
      ? member.workplace
      : null,
  ].filter((detail): detail is string => Boolean(detail));

  return details.join(", ");
};

const groupCommitteeMembers = (members: ProgramCommitteeMember[]) => {
  const groupedMembers = new Map<string, ProgramCommitteeMember[]>();

  members.forEach((member) => {
    const typeKey = getCommitteeTypeKey(member.committee_type);
    const group = groupedMembers.get(typeKey);

    if (group) {
      group.push(member);
      return;
    }

    groupedMembers.set(typeKey, [member]);
  });

  return Array.from(groupedMembers.entries())
    .sort(([typeA], [typeB]) => {
      const orderA = getCommitteeTypeOrder(typeA);
      const orderB = getCommitteeTypeOrder(typeB);

      if (orderA !== orderB) return orderA - orderB;

      return getCommitteeTypeLabel(typeA).localeCompare(
        getCommitteeTypeLabel(typeB),
        "ru",
      );
    })
    .map(([typeKey, group]) => ({
      typeKey,
      label: getCommitteeTypeLabel(typeKey),
      members: [...group].sort(
        (memberA, memberB) =>
          memberA.sort_order - memberB.sort_order ||
          memberA.full_name.localeCompare(memberB.full_name, "ru"),
      ),
    }));
};

const EventCommittee = ({ members }: EventCommitteeProps) => {
  const titleId = useId();
  const groups = groupCommitteeMembers(members);

  return (
    <Card
      component="section"
      elevation={0}
      aria-labelledby={titleId}
      className={styles.committeeCard}
    >
      <CardContent>
        <Typography id={titleId} variant="h5" component="h2" gutterBottom>
          Оргкомитет
        </Typography>

        {groups.length === 0 ? (
          <Typography color="text.secondary">
            Состав оргкомитета пока не указан.
          </Typography>
        ) : (
          <Stack spacing={3}>
            {groups.map((group) => (
              <Box key={group.typeKey}>
                <Typography variant="h6" component="h3" gutterBottom>
                  {group.label}
                </Typography>

                <Stack spacing={1.5}>
                  {group.members.map((member) => {
                    const details = getMemberDetails(member);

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

                          {member.role ? (
                            <Chip
                              label={member.role}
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
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default EventCommittee;
