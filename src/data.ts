import type { Blogger, Drop, Sketch, AuctionItem, Battle } from "./types";

export const bloggers: Blogger[] = [
  {
    id: "vertigo",
    name: "VERTIGO",
    platform: "YouTube · 2,4 млн",
    tagline: "Технообзоры и разборы без цензуры",
    emojiColor: "#3EC5FF",
    fans: 87,
    guild: "Крыло Падения",
    stats: { drops: 6, battlesWon: 4, legends: 3 },
  },
  {
    id: "mira",
    name: "Мира Север",
    platform: "TikTok · 1,8 млн",
    tagline: "Уличная мода и челленджи",
    emojiColor: "#FF5C7A",
    fans: 92,
    guild: "Северный Отряд",
    stats: { drops: 8, battlesWon: 6, legends: 1 },
  },
  {
    id: "grom",
    name: "Громов",
    platform: "Telegram · 940 тыс.",
    tagline: "Игровая аналитика и инсайды",
    emojiColor: "#B7FF2E",
    fans: 74,
    guild: "Канал Грома",
    stats: { drops: 4, battlesWon: 2, legends: 2 },
  },
];

export const drops: Drop[] = [
  {
    id: "d1",
    bloggerId: "mira",
    title: "Худи «Арктика 04»",
    story:
      "Тот самый крой из челленджа «7 дней на полюсе» — зрители просили его в производство 11 месяцев. Каждая вещь сшита партией в 300 экземпляров.",
    price: 5900,
    progress: 63,
    goal: 300,
    preorders: 189,
    hoursLeft: 12,
    collection: "mira-s3",
    collectionSize: 5,
    itemNumber: 2,
    access: [
      "Закрытый чат «Северный Отряд» навсегда",
      "Эксклюзивное видео: закулисье съёмок",
      "Ранний доступ к дропу №3 сезона",
    ],
    imageSeed: "arctic-hoodie",
  },
  {
    id: "d2",
    bloggerId: "vertigo",
    title: "Бомбер «Тестовый Полигон»",
    story:
      "Эскиз нарисовал сам VERTIGO в прямом эфире — 40 тысяч зрителей голосовали за каждую деталь. Патч с номером экземпляра вышивается вручную.",
    price: 8900,
    progress: 81,
    goal: 200,
    preorders: 162,
    hoursLeft: 26,
    collection: "vertigo-s2",
    collectionSize: 4,
    itemNumber: 1,
    access: [
      "Закрытая трансляция: разбор железа 2026",
      "Чат «Полигон» — голосование за следующие обзоры",
      "Скидка 20% на легенды аукциона",
    ],
    imageSeed: "test-bomber",
  },
  {
    id: "d3",
    bloggerId: "grom",
    title: "Лонгслив «Патчноут v7»",
    story:
      "Семь итераций дизайна, каждую утверждал канал голосованием. Внутренний принт — секретный патчноут, который никогда не выходил публично.",
    price: 3400,
    progress: 44,
    goal: 500,
    preorders: 220,
    hoursLeft: 70,
    collection: "grom-s1",
    collectionSize: 5,
    itemNumber: 3,
    access: [
      "Закрытый канал с инсайдами — 3 месяца",
      "Имя в титрах следующего видеоролика",
    ],
    imageSeed: "patchnot-longsleeve",
  },
];

export const sketches: Sketch[] = [
  {
    id: "s1",
    bloggerId: "mira",
    title: "Куртка «Метель»",
    votes: 4120,
    desc: "Светоотражающий верх, внутри — принт со снежинками из комментариев фанатов.",
  },
  {
    id: "s2",
    bloggerId: "mira",
    title: "Комбинезон «Антарктида»",
    votes: 3340,
    desc: "Полный образ из челленджа. Дорого в производстве — нужно 70% голосов.",
  },
  {
    id: "s3",
    bloggerId: "mira",
    title: "Шапка «Полюс»",
    votes: 5010,
    desc: "Аксессуар для старта коллекции. Самый быстрый путь к дропу.",
  },
];

export const auctionItems: AuctionItem[] = [
  {
    id: "a1",
    bloggerId: "vertigo",
    title: "Клавиатура из обзора «Топ-5 за всю историю»",
    story:
      "Рабочая клавиатура из легендарного обзора 2024 года. Видео набрало 9,2 млн просмотров. Сертификат подлинности + NFC-метка с подписью.",
    currentBid: 42000,
    bids: 31,
    hoursLeft: 9,
  },
  {
    id: "a2",
    bloggerId: "grom",
    title: "Значок с турнира «Громовой Кубок»",
    story:
      "Личный значок вручён организаторами финала 2025. В коллекции Громова таких два, второй — в его шкафу.",
    currentBid: 8900,
    bids: 14,
    hoursLeft: 30,
  },
];

export const battles: Battle[] = [
  {
    id: "b1",
    bloggerA: "mira",
    bloggerB: "vertigo",
    scoreA: 5240,
    scoreB: 4980,
    prize: "Коллаб-дроп «Полярный Полигон»: коллекция от обоих, дизайн от победителя",
    hoursLeft: 6,
  },
  {
    id: "b2",
    bloggerA: "grom",
    bloggerB: "mira",
    scoreA: 2110,
    scoreB: 2860,
    prize: "Совместная лайв-трансляция + мистери-боксы только для армии победителя",
    hoursLeft: 20,
  },
];

export const bloggerById = (id: string) => bloggers.find((b) => b.id === id)!;
export const fmt = (n: number) => n.toLocaleString("ru-RU") + " ₽";
