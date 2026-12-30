import { useSyncExternalStore } from "react";
import type { Page } from "./types";

export interface InventoryItem {
  dropId: string;
  title: string;
  price: number;
  bloggerId: string;
  itemNumber: number;
  collectionSize: number;
  collection: string;
  activated: boolean;
}

export interface Account {
  id: string;
  name: string;
  email: string;
  passHash: string;
  createdAt: number;
  role: "user" | "admin";
}

export interface PresenceEntry {
  key: string; // userId или "guest:<tabId>"
  name: string;
  role: "user" | "admin" | "guest";
  page: string;
  lastSeen: number;
}

export interface State {
  points: number;
  level: number;
  inventory: InventoryItem[];
  votes: Record<string, string>; // bloggerId -> sketchId
  battleVotes: Record<string, string>; // battleId -> bloggerId
  orders: number;
  donated: number; // всего задонато баллов
  page: Page;
  user: { id: string; name: string; email: string; createdAt: number; role: "user" | "admin" } | null;
}

export interface LeaderRow {
  id: string;
  name: string;
  role: "user" | "admin";
  points: number;
  donated: number;
  level: number;
}

const USERS_KEY = "arena-legends-users-v1";
const SESSION_KEY = "arena-legends-session-v1";
const PRESENCE_KEY = "arena-legends-presence-v1";
const stateKey = (userId: string | null) => `arena-legends-state-v1:${userId ?? "guest"}`;

// админ по умолчанию: admin@arena.ru / admin123
const ADMIN_EMAIL = "admin@arena.ru";
const ADMIN_PASS_HASH = hashPass("admin123");

const initial: State = {
  points: 250,
  level: 1,
  inventory: [],
  votes: {},
  battleVotes: {},
  orders: 0,
  donated: 0,
  page: { view: "home" },
  user: null,
};

// простой хэш пароля (MVP-демо, данные локальные)
function hashPass(pass: string): string {
  let h = 5381;
  for (let i = 0; i < pass.length; i++) h = ((h << 5) + h + pass.charCodeAt(i)) | 0;
  return `h${h}`;
}

function loadUsers(): Account[] {
  let users: Account[] = [];
  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]");
  } catch {
    users = [];
  }
  // админ создаётся при первом запуске, если ещё не зарегистрирован
  if (!users.some((u) => u.email === ADMIN_EMAIL)) {
    users.push({
      id: "u_admin",
      name: "Админ",
      email: ADMIN_EMAIL,
      passHash: ADMIN_PASS_HASH,
      createdAt: Date.now(),
      role: "admin",
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  return users;
}

function saveUsers(users: Account[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/* ---------- присутствие (кто сейчас на сайте) ---------- */

const TAB_ID = Math.random().toString(36).slice(2, 9);

function loadPresence(): PresenceEntry[] {
  try {
    return JSON.parse(localStorage.getItem(PRESENCE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function touchPresence() {
  const key = state.user ? `u:${state.user.id}` : `guest:${TAB_ID}`;
  const entry: PresenceEntry = {
    key,
    name: state.user?.name ?? "Гость",
    role: state.user?.role ?? "guest",
    page: state.page.view,
    lastSeen: Date.now(),
  };
  const others = loadPresence().filter((p) => p.key !== key);
  localStorage.setItem(PRESENCE_KEY, JSON.stringify([...others, entry]));
}

function dropPresence() {
  const key = state.user ? `u:${state.user.id}` : `guest:${TAB_ID}`;
  localStorage.setItem(PRESENCE_KEY, JSON.stringify(loadPresence().filter((p) => p.key !== key)));
}

// гость на этой вкладке: свой ключ, обновляется периодически
setInterval(touchPresence, 15000);
window.addEventListener("beforeunload", () => {
  if (!state.user) dropPresence();
});

function loadSession(): Account | null {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    return loadUsers().find((u) => u.id === id) ?? null;
  } catch {
    return null;
  }
}

function loadStateFor(userId: string | null, user: Account | null): State {
  const withUser = (): State => ({
    ...initial,
    user: user
      ? { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, role: user.role }
      : null,
  });
  try {
    const raw = localStorage.getItem(stateKey(userId));
    if (!raw) return withUser();
    const s: State = { ...withUser(), ...JSON.parse(raw) };
    s.user = user
      ? { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, role: user.role }
      : null;
    return s;
  } catch {
    return withUser();
  }
}

const sessionUser = loadSession();
let state: State = loadStateFor(sessionUser?.id ?? null, sessionUser);
const listeners = new Set<() => void>();

// регистрируем текущую вкладку в присутствии при старте
touchPresence();

function save() {
  localStorage.setItem(stateKey(state.user?.id ?? null), JSON.stringify({ ...state, user: undefined }));
}

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  save();
  touchPresence();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useApp() {
  return useSyncExternalStore(subscribe, () => state);
}

export const actions = {
  nav: (page: Page) => set({ page }),
  buyDrop: (drop: import("./types").Drop, bloggerId: string, onDone: () => void) => {
    // в MVP покупка симулируется: предмет уходит в инвентарь, баллы начисляются
    const item: InventoryItem = {
      dropId: drop.id,
      title: drop.title,
      price: drop.price,
      bloggerId,
      itemNumber: drop.preorders + 1,
      collectionSize: drop.collectionSize,
      collection: drop.collection,
      activated: false,
    };
    set({
      inventory: [item, ...state.inventory],
      points: state.points + Math.round(drop.price / 100), // 1 балл за 100 ₽
      orders: state.orders + 1,
    });
    onDone();
  },
  activateKey: (idx: number) => {
    const inv = [...state.inventory];
    if (inv[idx]) inv[idx] = { ...inv[idx], activated: true };
    set({ inventory: inv, points: state.points + 100 });
  },
  voteSketch: (bloggerId: string, sketchId: string) => {
    const prev = state.votes[bloggerId];
    const votes = { ...state.votes, [bloggerId]: sketchId };
    set({
      votes,
      points: prev === sketchId ? state.points : state.points + 25,
    });
  },
  voteBattle: (battleId: string, bloggerId: string) => {
    const prev = state.battleVotes[battleId];
    const battleVotes = { ...state.battleVotes, [battleId]: bloggerId };
    set({
      battleVotes,
      points: prev === bloggerId ? state.points : state.points + 15,
    });
  },
  reset: () => set({ points: initial.points, level: initial.level, inventory: [], votes: {}, battleVotes: {}, orders: 0, donated: 0 }),
  donate: (amount: number) => {
    // донат — списание баллов в поддержку арены (MVP, без реальных платежей)
    if (amount <= 0 || amount > state.points) return "Недостаточно баллов";
    set({ points: state.points - amount, donated: state.donated + amount });
    return null;
  },
  register: (name: string, email: string, password: string): string | null => {
    const users = loadUsers();
    const mail = email.trim().toLowerCase();
    if (!name.trim()) return "Введи ник";
    if (!/^\S+@\S+\.\S+$/.test(mail)) return "Неверный email";
    if (password.length < 4) return "Пароль минимум 4 символа";
    if (users.some((u) => u.email === mail)) return "Аккаунт с таким email уже существует";
    const account: Account = {
      id: `u_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      email: mail,
      passHash: hashPass(password),
      createdAt: Date.now(),
      role: "user",
    };
    saveUsers([...users, account]);
    localStorage.setItem(SESSION_KEY, account.id);
    state = { ...initial, page: state.page, user: { id: account.id, name: account.name, email: account.email, createdAt: account.createdAt, role: account.role } };
    save();
    touchPresence();
    listeners.forEach((l) => l());
    return null;
  },
  login: (email: string, password: string): string | null => {
    const users = loadUsers();
    const account = users.find((u) => u.email === email.trim().toLowerCase());
    if (!account || account.passHash !== hashPass(password)) return "Неверный email или пароль";
    localStorage.setItem(SESSION_KEY, account.id);
    state = loadStateFor(account.id, account);
    save();
    touchPresence();
    listeners.forEach((l) => l());
    return null;
  },
  logout: () => {
    dropPresence();
    localStorage.removeItem(SESSION_KEY);
    state = loadStateFor(null, null);
    state = { ...state, page: { view: "home" } };
    save();
    touchPresence();
    listeners.forEach((l) => l());
  },
  updateName: (name: string) => {
    if (!state.user || !name.trim()) return;
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === state.user!.id);
    if (idx === -1) return;
    users[idx] = { ...users[idx], name: name.trim() };
    saveUsers(users);
    set({ user: { ...state.user, name: name.trim() } });
  },
};

/* ---------- справочники для админки ---------- */

export const VIEW_LABELS: Record<string, string> = {
  home: "Арены",
  blogger: "Страница блогера",
  drop: "Страница дропа",
  profile: "Инвентарь",
  auth: "Вход / регистрация",
  account: "Профиль",
  admin: "Админка",
};

export function listAccounts(): { id: string; name: string; email: string; role: string; createdAt: number }[] {
  return loadUsers().map(({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt }));
}

// таблица лидеров по всем зарегистрированным пользователям
export function leaderboard(): LeaderRow[] {
  return loadUsers()
    .map((u) => {
      try {
        const raw = localStorage.getItem(stateKey(u.id));
        const s: State = raw ? { ...initial, ...JSON.parse(raw) } : initial;
        return {
          id: u.id,
          name: u.name,
          role: u.role,
          points: s.points,
          donated: s.donated ?? 0,
          level: Math.floor(s.points / 300) + 1,
        };
      } catch {
        return { id: u.id, name: u.name, role: u.role, points: initial.points, donated: 0, level: 1 };
      }
    })
    .sort((a, b) => b.points - a.points);
}

// онлайн = активность за последние 45 секунд
export function onlinePresence(): PresenceEntry[] {
  const cutoff = Date.now() - 45000;
  return loadPresence()
    .filter((p) => p.lastSeen >= cutoff)
    .sort((a, b) => b.lastSeen - a.lastSeen);
}
