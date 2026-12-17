export type Work = {
  id: number;
  eventId: string;
  title: string;
  author: string;
};

const works: Work[] = [
  { id: 1, eventId: "conf-2023", title: "Работа №1", author: "Иванов И.И." },
  { id: 2, eventId: "conf-2023", title: "Работа №2", author: "Петров П.П." },
  { id: 3, eventId: "conf-2023", title: "Работа №3", author: "Сидоров С.С." },
  { id: 4, eventId: "conf-2023", title: "Работа №4", author: "Кузнецова А.А." },
  { id: 5, eventId: "conf-2023", title: "Работа №5", author: "Смирнов Д.Д." },
  { id: 6, eventId: "conf-2023", title: "Работа №6", author: "Волкова Е.Е." },
  { id: 7, eventId: "conf-2023", title: "Работа №7", author: "Морозов Н.Н." },
  { id: 8, eventId: "conf-2023", title: "Работа №8", author: "Павлова О.О." },
  { id: 9, eventId: "conf-2023", title: "Работа №9", author: "Соколов Р.Р." },
  {
    id: 10,
    eventId: "conf-2023",
    title: "Работа №10",
    author: "Никитина М.М.",
  },
  { id: 11, eventId: "conf-2023", title: "Работа №11", author: "Фёдоров К.К." },
  { id: 12, eventId: "conf-2023", title: "Работа №12", author: "Егорова Т.Т." },
  { id: 13, eventId: "conf-2023", title: "Работа №13", author: "Зайцев В.В." },
  { id: 14, eventId: "conf-2023", title: "Работа №14", author: "Иляьс И.И." },
  { id: 15, eventId: "conf-2023", title: "Работа №15", author: "Павлов П.П." },
];

export const mockWorksByEvent = (eventId: string) =>
  works.filter((w) => w.eventId === eventId);
