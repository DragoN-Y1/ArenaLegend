export interface Blogger {
  id: string;
  name: string;
  platform: string;
  tagline: string;
  emojiColor: string;
  fans: number; // уровень фан-базы
  guild: string;
  stats: { drops: number; battlesWon: number; legends: number };
}

export interface Drop {
  id: string;
  bloggerId: string;
  title: string;
  story: string; // лор предмета
  price: number;
  progress: number; // % собранных предзаказов
  goal: number; // сколько предзаказов нужно
  preorders: number;
  hoursLeft: number;
  collection: string; // id коллекции
  collectionSize: number;
  itemNumber: number;
  access: string[]; // что открывает предмет
  imageSeed: string;
}

export interface Sketch {
  id: string;
  bloggerId: string;
  title: string;
  votes: number;
  desc: string;
}

export interface AuctionItem {
  id: string;
  bloggerId: string;
  title: string;
  story: string; // provenance: из какого ролика
  currentBid: number;
  bids: number;
  hoursLeft: number;
}

export interface Battle {
  id: string;
  bloggerA: string;
  bloggerB: string;
  scoreA: number;
  scoreB: number;
  prize: string;
  hoursLeft: number;
}

export type Page =
  | { view: "home" }
  | { view: "blogger"; id: string }
  | { view: "drop"; id: string }
  | { view: "profile" }
  | { view: "auth" }
  | { view: "account" }
  | { view: "admin" }
  | { view: "leaderboard" };
