import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster, toast } from "sonner";
import { bloggers, drops, sketches, auctionItems, battles, bloggerById, fmt } from "./data";
import type { Drop, Blogger, AuctionItem } from "./types";
import { useApp, actions, listAccounts, onlinePresence, leaderboard, VIEW_LABELS } from "./store";

/* ---------- мелкие компоненты ---------- */

function TimeLeft({ hours }: { hours: number }) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return (
    <span className="text-xs font-bold text-muted tabular-nums">
      {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:00
    </span>
  );
}

function Avatar({ blogger, size = 40 }: { blogger: Blogger; size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-display text-bg shrink-0"
      style={{ width: size, height: size, background: blogger.emojiColor, fontSize: size * 0.44 }}
    >
      {blogger.name[0]}
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-surface2 overflow-hidden">
      <div
        className="h-full rounded-full bg-acid transition-all"
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-xl md:text-2xl mb-4 tracking-wide">
      <span className="text-acid">//</span> {children}
    </h2>
  );
}

/* ---------- шапка ---------- */

function Header() {
  const { points, page, user } = useApp();
  const isAdmin = user?.role === "admin";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
        <button
          onClick={() => actions.nav({ view: "home" })}
          className="font-display text-base sm:text-lg tracking-wider cursor-pointer text-left shrink-0"
        >
          АРЕНА<span className="text-acid">ЛЕГЕНД</span>
        </button>
        <nav className="flex items-center gap-0.5 sm:gap-2">
          <button
            onClick={() => actions.nav({ view: "home" })}
            className={`text-xs sm:text-sm font-semibold px-1.5 sm:px-3 py-2 rounded-md cursor-pointer hover:text-acid transition-colors ${
              page.view === "home" ? "text-acid" : "text-muted"
            }`}
          >
            Арены
          </button>
          <button
            onClick={() => actions.nav({ view: "profile" })}
            className={`text-xs sm:text-sm font-semibold px-1.5 sm:px-3 py-2 rounded-md cursor-pointer hover:text-acid transition-colors ${
              page.view === "profile" ? "text-acid" : "text-muted"
            }`}
          >
            <span className="sm:hidden">Инвентарь</span>
            <span className="hidden sm:inline">Мой инвентарь</span>
          </button>
          <button
            onClick={() => actions.nav({ view: "account" })}
            className={`text-xs sm:text-sm font-semibold px-1.5 sm:px-3 py-2 rounded-md cursor-pointer hover:text-acid transition-colors ${
              page.view === "account" ? "text-acid" : "text-muted"
            }`}
          >
            Профиль
          </button>
          <button
            onClick={() => actions.nav({ view: "leaderboard" })}
            className={`text-xs sm:text-sm font-semibold px-1.5 sm:px-3 py-2 rounded-md cursor-pointer hover:text-acid transition-colors ${
              page.view === "leaderboard" ? "text-acid" : "text-muted"
            }`}
          >
            Лидеры
          </button>
          {isAdmin && (
            <button
              onClick={() => actions.nav({ view: "admin" })}
              className={`text-xs sm:text-sm font-semibold px-1.5 sm:px-3 py-2 rounded-md cursor-pointer transition-colors ${
                page.view === "admin" ? "text-danger" : "text-danger/60 hover:text-danger"
              }`}
              title="Только для админов"
            >
              ⚙ Админка
            </button>
          )}
          <div className="flex items-center gap-1.5 bg-surface border border-line rounded-full px-2 sm:px-3 py-1.5 ml-1">
            <span className="w-2 h-2 rounded-full bg-acid" />
            <span className="text-sm font-bold tabular-nums">{points}</span>
            <span className="text-xs text-muted hidden sm:inline">баллов</span>
          </div>
          {user ? (
            <button
              onClick={() => actions.nav({ view: "account" })}
              className="flex items-center gap-2 bg-surface border border-line rounded-full pl-1 pr-2 sm:pr-3 py-1 ml-1 cursor-pointer hover:border-acid/60 transition-colors shrink-0"
              title={user.email}
            >
              <span className="w-7 h-7 rounded-full bg-acid/15 border border-acid flex items-center justify-center font-display text-xs text-acid">
                {user.name[0]?.toUpperCase()}
              </span>
              <span className="text-xs font-semibold hidden sm:inline max-w-24 truncate">{user.name}</span>
            </button>
          ) : (
            <Button
              size="sm"
              className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer ml-1"
              onClick={() => actions.nav({ view: "auth" })}
            >
              Войти
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}

/* ---------- главная ---------- */

function BattleCard({ battleId }: { battleId: string }) {
  const { battleVotes } = useApp();
  const battle = battles.find((b) => b.id === battleId)!;
  const a = bloggerById(battle.bloggerA);
  const b = bloggerById(battle.bloggerB);
  const total = battle.scoreA + battle.scoreB;
  const myVote = battleVotes[battle.id];
  return (
    <div className="bg-surface border border-line rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold text-danger uppercase tracking-widest">Битва фан-баз</span>
        <TimeLeft hours={battle.hoursLeft} />
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            actions.voteBattle(battle.id, a.id);
            if (battleVotes[battle.id] !== a.id) toast(`Голос за ${a.name}: +15 баллов`, { icon: "⚔️" });
          }}
          className={`flex-1 flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
            myVote === a.id ? "border-acid bg-acid/10" : "border-line hover:border-muted"
          }`}
        >
          <Avatar blogger={a} />
          <div className="text-left">
            <div className="font-display text-sm">{a.name}</div>
            <div className="text-xs text-muted tabular-nums">{battle.scoreA.toLocaleString("ru-RU")}</div>
          </div>
        </button>
        <span className="font-display text-muted">VS</span>
        <button
          onClick={() => {
            actions.voteBattle(battle.id, b.id);
            if (battleVotes[battle.id] !== b.id) toast(`Голос за ${b.name}: +15 баллов`, { icon: "⚔️" });
          }}
          className={`flex-1 flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
            myVote === b.id ? "border-acid bg-acid/10" : "border-line hover:border-muted"
          }`}
        >
          <Avatar blogger={b} />
          <div className="text-left">
            <div className="font-display text-sm">{b.name}</div>
            <div className="text-xs text-muted tabular-nums">{battle.scoreB.toLocaleString("ru-RU")}</div>
          </div>
        </button>
      </div>
      <div className="mt-3">
        <div className="flex h-2 rounded-full overflow-hidden">
          <div style={{ width: `${(battle.scoreA / total) * 100}%`, background: a.emojiColor }} />
          <div style={{ width: `${(battle.scoreB / total) * 100}%`, background: b.emojiColor }} />
        </div>
      </div>
      <p className="text-xs text-muted mt-3">Приз: {battle.prize}</p>
      {myVote && (
        <p className="text-xs text-acid font-semibold mt-2">Твой голос за {bloggerById(myVote).name}. +15 баллов</p>
      )}
    </div>
  );
}

function DropCard({ drop }: { drop: Drop }) {
  const blogger = bloggerById(drop.bloggerId);
  return (
    <button
      onClick={() => actions.nav({ view: "drop", id: drop.id })}
      className="bg-surface border border-line rounded-2xl p-5 text-left cursor-pointer hover:border-acid/60 transition-colors w-full group"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Avatar blogger={blogger} size={28} />
          <span className="text-xs text-muted font-semibold">{blogger.name}</span>
        </div>
        <TimeLeft hours={drop.hoursLeft} />
      </div>
      <div
        className="h-28 rounded-xl mb-4 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${blogger.emojiColor}22, ${blogger.emojiColor}0a)` }}
      >
        <div className="absolute inset-0 flex items-center justify-center font-display text-4xl text-ink/10 group-hover:scale-110 transition-transform">
          {drop.itemNumber}/{drop.collectionSize}
        </div>
        <div className="absolute bottom-2 left-3 text-xs font-bold text-ink/70">Коллекция сезона</div>
      </div>
      <h3 className="font-display text-base mb-1">{drop.title}</h3>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted">предзаказов {drop.preorders}/{drop.goal}</span>
        <span className="font-bold text-acid">{fmt(drop.price)}</span>
      </div>
      <ProgressBar value={drop.progress} />
      <p className="text-xs text-muted mt-3 line-clamp-2">{drop.story}</p>
    </button>
  );
}

function AuctionCard({ item }: { item: AuctionItem }) {
  const blogger = bloggerById(item.bloggerId);
  const [bid, setBid] = useState(0);
  return (
    <div className="bg-surface border border-line rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-acid uppercase tracking-widest">Легенда · аукцион</span>
        <TimeLeft hours={item.hoursLeft} />
      </div>
      <div className="flex items-start gap-3 mb-3">
        <Avatar blogger={blogger} />
        <div>
          <h3 className="font-display text-sm leading-snug">{item.title}</h3>
          <p className="text-xs text-muted mt-1">{blogger.name} · сертификат + NFC-подпись</p>
        </div>
      </div>
      <p className="text-xs text-muted mb-4">{item.story}</p>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-bold tabular-nums">{fmt(item.currentBid + bid * 500)}</div>
          <div className="text-xs text-muted">{item.bids + bid} ставок</div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="border-line text-muted hover:text-acid hover:border-acid cursor-pointer"
            onClick={() => setBid((x) => x + 1)}
          >
            Ставка +500
          </Button>
          {bid > 0 && (
            <Button className="bg-acid text-bg hover:bg-acid-dim cursor-pointer" onClick={() => setBid(0)}>
              Отменить
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
      <section className="pt-6">
        <h1 className="font-display text-4xl md:text-6xl leading-tight">
          НЕ МАГАЗИН.
          <br />
          <span className="text-acid">АРЕНА,</span> ГДЕ ВЕЩИ — ЛЕГЕНДЫ
        </h1>
        <p className="text-muted mt-4 max-w-xl text-base leading-relaxed">
          Фан-хаб, где блогеры сражаются фан-базами, дропы собираются голосованием, а каждая вещь
          имеет историю, номер экземпляра и открывает доступ к закрытой зоне.
        </p>
        <div className="flex gap-3 mt-6">
          <Button
            className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer"
            onClick={() => document.getElementById("drops")?.scrollIntoView({ behavior: "smooth" })}
          >
            Голосовать в битве
          </Button>
          <Button
            variant="outline"
            className="border-line text-muted hover:text-acid hover:border-acid cursor-pointer"
            onClick={() => actions.nav({ view: "profile" })}
          >
            Мой инвентарь
          </Button>
        </div>
      </section>

      <section id="drops">
        <SectionTitle>Битвы идут сейчас</SectionTitle>
        <div className="grid md:grid-cols-2 gap-4">
          {battles.map((b) => (
            <BattleCard key={b.id} battleId={b.id} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Живые дропы</SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {drops.map((d) => (
            <DropCard key={d.id} drop={d} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Аукцион легенд</SectionTitle>
        <div className="grid md:grid-cols-2 gap-4">
          {auctionItems.map((a) => (
            <AuctionCard key={a.id} item={a} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Штаб-квартиры блогеров</SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bloggers.map((b) => (
            <button
              key={b.id}
              onClick={() => actions.nav({ view: "blogger", id: b.id })}
              className="bg-surface border border-line rounded-2xl p-5 text-left cursor-pointer hover:border-acid/60 transition-colors group"
            >
              <div className="flex items-center gap-3 mb-4">
                <Avatar blogger={b} size={48} />
                <div>
                  <div className="font-display">{b.name}</div>
                  <div className="text-xs text-muted">{b.platform}</div>
                </div>
              </div>
              <p className="text-sm text-muted mb-4">{b.tagline}</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  ["дропов", b.stats.drops],
                  ["побед", b.stats.battlesWon],
                  ["легенд", b.stats.legends],
                ].map(([label, val]) => (
                  <div key={label} className="bg-surface2 rounded-lg py-2">
                    <div className="font-display text-acid">{val}</div>
                    <div className="text-[10px] text-muted uppercase">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-muted">Уровень фан-базы</span>
                <span className="font-display text-sm text-acid">{b.fans}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- страница блогера ---------- */

function BloggerPage({ id }: { id: string }) {
  const { votes } = useApp();
  const blogger = bloggerById(id);
  const mySketches = sketches.filter((s) => s.bloggerId === id);
  const myDrops = drops.filter((d) => d.bloggerId === id);
  const myAuctions = auctionItems.filter((a) => a.bloggerId === id);
  const myVote = votes[id];
  const totalVotes = mySketches.reduce((s, x) => s + x.votes, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      <div className="flex items-center gap-4">
        <Avatar blogger={blogger} size={72} />
        <div>
          <h1 className="font-display text-3xl">{blogger.name}</h1>
          <p className="text-muted text-sm">{blogger.platform} · {blogger.tagline}</p>
          <p className="text-xs text-acid mt-1">Гильдия «{blogger.guild}»</p>
        </div>
      </div>

      {myDrops.length > 0 && (
        <section>
          <SectionTitle>Активные дропы</SectionTitle>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myDrops.map((d) => (
              <DropCard key={d.id} drop={d} />
            ))}
          </div>
        </section>
      )}

      {mySketches.length > 0 && (
        <section>
          <SectionTitle>Голосование: следующий дроп</SectionTitle>
          <p className="text-sm text-muted mb-4">
            Фанаты выбирают эскиз. Победивший дизайн уходит в производство. Голос = 25 баллов.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {mySketches.map((s) => {
              const share = Math.round((s.votes / totalVotes) * 100);
              const isMine = myVote === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    actions.voteSketch(id, s.id);
                    if (votes[id] !== s.id) toast(`Голос за «${s.title}»: +25 баллов`, { icon: "🗳️" });
                  }}
                  className={`bg-surface border rounded-2xl p-5 text-left cursor-pointer transition-all ${
                    isMine ? "border-acid" : "border-line hover:border-muted"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-sm">{s.title}</h3>
                    {isMine && <span className="text-xs font-bold text-acid">твой выбор</span>}
                  </div>
                  <p className="text-xs text-muted mb-4">{s.desc}</p>
                  <ProgressBar value={share} />
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-muted tabular-nums">{s.votes.toLocaleString("ru-RU")} голосов</span>
                    <span className="font-bold text-acid">{share}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {myAuctions.length > 0 && (
        <section>
          <SectionTitle>Личные вещи из роликов</SectionTitle>
          <div className="grid md:grid-cols-2 gap-4">
            {myAuctions.map((a) => (
              <AuctionCard key={a.id} item={a} />
            ))}
          </div>
        </section>
      )}

      <Button variant="outline" className="border-line text-muted hover:text-acid cursor-pointer" onClick={() => actions.nav({ view: "home" })}>
        ← На арену
      </Button>
    </div>
  );
}

/* ---------- страница дропа ---------- */

function DropPage({ id }: { id: string }) {
  const { inventory } = useApp();
  const drop = drops.find((d) => d.id === id)!;
  const blogger = bloggerById(drop.bloggerId);
  const [bought, setBought] = useState(false);
  const owned = inventory.filter((i) => i.dropId === id).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div
        className="rounded-3xl p-8 md:p-10 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${blogger.emojiColor}1f, ${blogger.emojiColor}08)` }}
      >
        <div className="flex items-center gap-3 mb-6">
          <Avatar blogger={blogger} size={36} />
          <button
            onClick={() => actions.nav({ view: "blogger", id: blogger.id })}
            className="text-sm font-semibold text-muted hover:text-acid cursor-pointer transition-colors"
          >
            {blogger.name} →
          </button>
        </div>
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1">
            <h1 className="font-display text-3xl md:text-4xl leading-tight">{drop.title}</h1>
            <p className="text-muted mt-4 leading-relaxed">{drop.story}</p>
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted">Предзаказы</span>
                <span className="font-bold tabular-nums">
                  {drop.preorders + owned} / {drop.goal} · {Math.min(100, Math.round(((drop.preorders + owned) / drop.goal) * 100))}%
                </span>
              </div>
              <ProgressBar value={((drop.preorders + owned) / drop.goal) * 100} />
              <div className="flex items-center justify-between text-sm mt-4">
                <span className="text-muted">До закрытия дропа</span>
                <TimeLeft hours={drop.hoursLeft} />
              </div>
            </div>
          </div>
          <div className="w-full md:w-64 shrink-0 bg-bg/60 border border-line rounded-2xl p-6 text-center">
            <div className="text-xs text-muted uppercase tracking-widest mb-2">Твой предмет</div>
            <div className="font-display text-5xl text-acid mb-1">
              {drop.itemNumber + owned}
            </div>
            <div className="text-xs text-muted mb-4">экземпляр из {drop.collectionSize * 100}</div>
            <div className="font-display text-2xl mb-4">{fmt(drop.price)}</div>
            {bought ? (
              <p className="text-acid text-sm font-bold">Заказ оформлен! +{Math.round(drop.price / 100)} баллов. Следи за прогрессом в инвентаре.</p>
            ) : (
              <Button
                className="w-full bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer"
                onClick={() => {
                  actions.buyDrop(drop, blogger.id, () => {
                    setBought(true);
                    toast(`Предзаказ «${drop.title}» оформлен! +${Math.round(drop.price / 100)} баллов`, { icon: "🏆" });
                  });
                }}
              >
                Оформить предзаказ
              </Button>
            )}
            {owned > 0 && <p className="text-xs text-muted mt-3">У тебя уже {owned} шт.</p>}
          </div>
        </div>
      </div>

      <section>
        <SectionTitle>Что откроет этот предмет</SectionTitle>
        <div className="grid md:grid-cols-3 gap-4">
          {drop.access.map((a) => (
            <div key={a} className="bg-surface border border-line rounded-2xl p-5 flex items-start gap-3">
              <span className="text-acid font-display mt-0.5">✓</span>
              <p className="text-sm">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Коллекция сезона · {drop.collectionSize} предметов</SectionTitle>
        <div className="flex gap-2">
          {Array.from({ length: drop.collectionSize }).map((_, i) => (
            <div
              key={i}
              className={`h-14 flex-1 rounded-xl border flex items-center justify-center font-display text-sm ${
                i + 1 === drop.itemNumber
                  ? "border-acid text-acid bg-acid/10"
                  : "border-line text-muted"
              }`}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-3">
          Собери все {drop.collectionSize} предметов сезона — получишь перманентный статус «Легенда гильдии».
        </p>
      </section>
    </div>
  );
}

/* ---------- профиль ---------- */

function Profile() {
  const { inventory, points, orders } = useApp();
  const level = Math.floor(points / 300) + 1;
  const progress = ((points % 300) / 300) * 100;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      <div className="bg-surface border border-line rounded-3xl p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-8">
          <div className="w-20 h-20 rounded-2xl bg-acid/10 border border-acid flex items-center justify-center font-display text-3xl text-acid shrink-0">
            {level}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-2xl">Уровень фаната: {level}</h1>
            <p className="text-muted text-sm mt-1">
              {points} баллов · {orders} предзаказов · {inventory.length} предметов в инвентаре
            </p>
            <div className="mt-4 max-w-sm">
              <div className="flex justify-between text-xs text-muted mb-1">
                <span>до уровня {level + 1}</span>
                <span>{points % 300}/300</span>
              </div>
              <ProgressBar value={progress} />
            </div>
          </div>
          <Button
            variant="outline"
            className="border-line text-muted hover:text-danger hover:border-danger cursor-pointer self-start"
            onClick={() => actions.reset()}
          >
            Сбросить прогресс
          </Button>
        </div>
      </div>

      <section>
        <SectionTitle>Инвентарь · цифровые двойники</SectionTitle>
        {inventory.length === 0 ? (
          <div className="bg-surface border border-dashed border-line rounded-2xl p-10 text-center">
            <p className="text-muted mb-4">Пока пусто. Купи первый предмет — он появится здесь карточкой с номером экземпляра.</p>
            <Button className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer" onClick={() => actions.nav({ view: "home" })}>
              К дропам
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventory.map((item, idx) => (
              <div key={idx} className="bg-surface border border-line rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase tracking-widest text-muted">
                    экземпляр {item.itemNumber}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-acid">
                    {item.activated ? "ключ активирован" : "ожидает активации"}
                  </span>
                </div>
                <h3 className="font-display text-base mb-1">{item.title}</h3>
                <p className="text-xs text-muted mb-4">{bloggerById(item.bloggerId).name} · {fmt(item.price)}</p>
                {item.activated ? (
                  <div className="bg-acid/10 border border-acid/40 rounded-xl p-3 text-xs text-acid">
                    Доступ открыт: закрытый чат, эксклюзивное видео, ранний доступ к следующему дропу.
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-acid/50 text-acid hover:bg-acid hover:text-bg cursor-pointer"
                    onClick={() => {
                      actions.activateKey(idx);
                      toast("Ключ активирован. Доступ открыт: +100 баллов", { icon: "🔑" });
                    }}
                  >
                    Сканировать NFC-ключ (+100 баллов)
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- вход / регистрация ---------- */

function AuthPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    setError(null);
    const err =
      tab === "register"
        ? actions.register(name, email, password)
        : actions.login(email, password);
    if (err) {
      setError(err);
      return;
    }
    toast(tab === "register" ? "Аккаунт создан. Добро пожаловать на арену!" : "С возвращением на арену!", { icon: "⚔️" });
    actions.nav({ view: "account" });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface border border-line rounded-3xl p-8">
        <h1 className="font-display text-2xl mb-1">
          {tab === "login" ? "ВХОД В АККАУНТ" : "РЕГИСТРАЦИЯ"}
        </h1>
        <p className="text-sm text-muted mb-6">
          {tab === "login"
            ? "Прогресс, баллы и инвентарь привязаны к аккаунту."
            : "Создай аккаунт, чтобы сохранять прогресс и получать статус фаната."}
        </p>

        <div className="flex gap-1 bg-bg border border-line rounded-xl p-1 mb-6">
          {(["login", "register"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setError(null);
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                tab === t ? "bg-acid text-bg" : "text-muted hover:text-acid"
              }`}
            >
              {t === "login" ? "Вход" : "Регистрация"}
            </button>
          ))}
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {tab === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-name" className="text-xs text-muted uppercase tracking-widest">Ник</Label>
              <Input
                id="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Твой позывной на арене"
                className="bg-bg border-line"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="auth-email" className="text-xs text-muted uppercase tracking-widest">Email</Label>
            <Input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="bg-bg border-line"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="auth-pass" className="text-xs text-muted uppercase tracking-widest">Пароль</Label>
            <Input
              id="auth-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Минимум 4 символа"
              className="bg-bg border-line"
            />
          </div>
          {error && <p className="text-sm text-danger font-semibold">{error}</p>}
          <Button type="submit" className="w-full bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer">
            {tab === "login" ? "Войти" : "Создать аккаунт"}
          </Button>
        </form>

        <button
          onClick={() => actions.nav({ view: "home" })}
          className="mt-6 w-full text-center text-xs text-muted hover:text-acid cursor-pointer transition-colors"
        >
          ← Вернуться на арену без входа
        </button>
      </div>
    </div>
  );
}

/* ---------- аккаунт ---------- */

function AccountPage() {
  const { user, points, orders, inventory } = useApp();
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(user?.name ?? "");

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-surface border border-line rounded-3xl p-8 text-center">
          <h1 className="font-display text-2xl mb-2">ВХОД ТРЕБУЕТСЯ</h1>
          <p className="text-sm text-muted mb-6">
            Профиль доступен зарегистрированным бойцам. Войди или создай аккаунт.
          </p>
          <div className="flex gap-3 justify-center">
            <Button className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer" onClick={() => actions.nav({ view: "auth" })}>
              Войти
            </Button>
            <Button variant="outline" className="border-line text-muted hover:text-acid hover:border-acid cursor-pointer" onClick={() => actions.nav({ view: "home" })}>
              На арену
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const level = Math.floor(points / 300) + 1;
  const joined = new Date(user.createdAt).toLocaleDateString("ru-RU");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-surface border border-line rounded-3xl p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-acid/10 border border-acid flex items-center justify-center font-display text-3xl text-acid shrink-0">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            {editName ? (
              <div className="flex items-center gap-2 max-w-sm">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-bg border-line"
                  autoFocus
                />
                <Button
                  className="bg-acid text-bg hover:bg-acid-dim cursor-pointer"
                  onClick={() => {
                    actions.updateName(name);
                    setEditName(false);
                    toast("Ник обновлён", { icon: "✅" });
                  }}
                >
                  Сохранить
                </Button>
                <Button variant="outline" className="border-line text-muted cursor-pointer" onClick={() => { setEditName(false); setName(user.name); }}>
                  Отмена
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl">{user.name}</h1>
                <button
                  onClick={() => { setEditName(true); setName(user.name); }}
                  className="text-xs text-muted hover:text-acid cursor-pointer"
                >
                  ✎ изменить
                </button>
              </div>
            )}
            <p className="text-muted text-sm mt-1">{user.email}</p>
            <p className="text-xs text-muted mt-1">На арене с {joined} · уровень фаната {level}</p>
          </div>
          <div className="flex gap-2 self-start">
            <Button
              variant="outline"
              className="border-line text-muted hover:text-acid hover:border-acid cursor-pointer"
              onClick={() => actions.nav({ view: "profile" })}
            >
              Инвентарь
            </Button>
            <Button
              variant="outline"
              className="border-line text-danger hover:border-danger cursor-pointer"
              onClick={() => {
                actions.logout();
                toast("Ты вышел из аккаунта", { icon: "👋" });
              }}
            >
              Выйти
            </Button>
          </div>
        </div>
      </div>

      <section>
        <SectionTitle>Статистика бойца</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ["Баллы", points.toLocaleString("ru-RU")],
            ["Уровень", level],
            ["Предзаказы", orders],
            ["Предметов", inventory.length],
          ].map(([label, val]) => (
            <div key={label} className="bg-surface border border-line rounded-2xl p-5 text-center">
              <div className="font-display text-2xl text-acid">{val}</div>
              <div className="text-xs text-muted uppercase tracking-widest mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- таблица лидеров ---------- */

function LeaderboardPage() {
  const { user, points, donated } = useApp();
  const [sort, setSort] = useState<"points" | "donated" | "level">("points");
  const [donateAmount, setDonateAmount] = useState("100");
  const [tick, setTick] = useState(0);

  // автообновление каждые 5 секунд
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(id);
  }, []);
  void tick;

  const rows = [...leaderboard()].sort((a, b) => b[sort] - a[sort]);
  const maxVal = Math.max(1, ...rows.map((r) => r[sort]));

  const medal = (i: number) => (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null);

  const donate = () => {
    const amount = parseInt(donateAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      toast("Введи сумму доната", { icon: "⚠️" });
      return;
    }
    const err = actions.donate(amount);
    if (err) {
      toast(err, { icon: "⚠️" });
      return;
    }
    toast(`Донат ${amount} баллов отправлен на поддержку арены! +${Math.round(amount / 10)} очков благодарности`, { icon: "💚" });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">
          ТАБЛИЦА <span className="text-acid">ЛИДЕРОВ</span>
        </h1>
        <p className="text-muted text-sm mt-2">Рейтинг бойцов арены. Обновляется каждые 5 секунд.</p>
      </div>

      {/* переключатель сортировки */}
      <div className="flex gap-1 bg-surface border border-line rounded-xl p-1 w-fit">
        {([
          ["points", "По баллам"],
          ["donated", "По донату"],
          ["level", "По уровню"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSort(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
              sort === key ? "bg-acid text-bg" : "text-muted hover:text-acid"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* блок доната для залогиненных */}
      {user && (
        <div className="bg-surface border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h3 className="font-display text-sm">💚 Поддержать арену</h3>
            <p className="text-xs text-muted mt-1">
              Отправь баллы на развитие. У тебя: {points} баллов · уже задонат: {donated}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="1"
              value={donateAmount}
              onChange={(e) => setDonateAmount(e.target.value)}
              className="bg-bg border-line w-28"
            />
            <Button className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer" onClick={donate}>
              Задонатить
            </Button>
          </div>
        </div>
      )}

      {/* таблица */}
      <div className="bg-surface border border-line rounded-2xl overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-line text-[10px] uppercase tracking-widest text-muted">
          <span className="col-span-1">#</span>
          <span className="col-span-5">Боец</span>
          <span className="col-span-2">Уровень</span>
          <span className="col-span-2">Баллы</span>
          <span className="col-span-2">Донат</span>
        </div>
        {rows.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">
            Пока нет бойцов. <button className="text-acid cursor-pointer hover:underline" onClick={() => actions.nav({ view: "auth" })}>Зарегистрируйся</button> и попади в рейтинг.
          </p>
        ) : (
          rows.map((r, i) => (
            <div
              key={r.id}
              className={`grid grid-cols-12 gap-2 px-5 py-3 border-b border-line/50 last:border-0 items-center text-sm ${
                r.id === user?.id ? "bg-acid/5" : ""
              }`}
            >
              <span className="col-span-1 font-display text-base">
                {medal(i) ?? <span className="text-muted">{i + 1}</span>}
              </span>
              <span className="col-span-5 font-semibold flex items-center gap-2">
                {r.name}
                {r.role === "admin" && (
                  <span className="text-[10px] uppercase tracking-widest font-bold text-danger border border-danger/40 bg-danger/10 px-1.5 py-0.5 rounded-full">
                    админ
                  </span>
                )}
                {r.id === user?.id && <span className="text-[10px] text-acid font-bold">← ты</span>}
              </span>
              <span className="col-span-2 font-display text-acid">{r.level}</span>
              <span className="col-span-2 tabular-nums">{r.points.toLocaleString("ru-RU")}</span>
              <span className="col-span-2 tabular-nums text-muted">{r.donated.toLocaleString("ru-RU")}</span>
              {/* полоса прогресса до лидера */}
              <div className="col-span-12 -mt-1 mb-1">
                <div className="h-1 rounded-full bg-surface2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-acid/60 transition-all"
                    style={{ width: `${(r[sort] / maxVal) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {rows.length === 0 && (
        <Button className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer" onClick={() => actions.nav({ view: "home" })}>
          На арену
        </Button>
      )}
    </div>
  );
}

/* ---------- админка (скрытая вкладка, только для admin) ---------- */

function AdminPage() {
  const { user } = useApp();
  const [tick, setTick] = useState(0);

  // не-админ не должен видеть содержимое даже по прямому переходу
  if (user?.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-surface border border-danger/40 rounded-3xl p-8 text-center">
          <h1 className="font-display text-2xl text-danger mb-2">ДОСТУП ЗАПРЕЩЁН</h1>
          <p className="text-sm text-muted mb-6">Раздел доступен только администраторам.</p>
          <Button className="bg-acid text-bg hover:bg-acid-dim font-bold cursor-pointer" onClick={() => actions.nav({ view: "home" })}>
            На арену
          </Button>
        </div>
      </div>
    );
  }

  // автообновление списка каждые 5 секунд
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(id);
  }, []);
  void tick;

  const online = onlinePresence();
  const accounts = listAccounts().sort((a, b) => b.createdAt - a.createdAt);
  const onlineKeys = new Set(online.map((p) => p.key));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      <div className="bg-surface border border-danger/40 rounded-3xl p-8">
        <h1 className="font-display text-2xl text-danger">⚙ АДМИН-ПАНЕЛЬ</h1>
        <p className="text-sm text-muted mt-1">
          Скрытый раздел. Видит его только администратор. Данные обновляются каждые 5 секунд.
        </p>
      </div>

      <section>
        <SectionTitle>Посещаемость · кто сейчас на сайте</SectionTitle>
        <div className="bg-surface border border-line rounded-2xl overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-line text-[10px] uppercase tracking-widest text-muted">
            <span className="col-span-4">Кто</span>
            <span className="col-span-2">Роль</span>
            <span className="col-span-3">Где на сайте</span>
            <span className="col-span-3 text-right">Активность</span>
          </div>
          {online.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">Сейчас никого нет.</p>
          ) : (
            online.map((p) => {
              const sec = Math.round((Date.now() - p.lastSeen) / 1000);
              return (
                <div key={p.key} className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-line/50 last:border-0 items-center text-sm">
                  <span className="col-span-4 font-semibold flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${p.role === "guest" ? "bg-muted" : "bg-acid"}`} />
                    {p.name}
                  </span>
                  <span className="col-span-2">
                    <span
                      className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border ${
                        p.role === "admin"
                          ? "text-danger border-danger/40 bg-danger/10"
                          : p.role === "user"
                            ? "text-acid border-acid/40 bg-acid/10"
                            : "text-muted border-line"
                      }`}
                    >
                      {p.role === "admin" ? "админ" : p.role === "user" ? "игрок" : "гость"}
                    </span>
                  </span>
                  <span className="col-span-3 text-muted">{VIEW_LABELS[p.page] ?? p.page}</span>
                  <span className="col-span-3 text-right text-xs text-muted tabular-nums">
                    {sec < 5 ? "только что" : `${sec} сек назад`}
                  </span>
                </div>
              );
            })
          )}
        </div>
        <p className="text-xs text-muted mt-2">
          Онлайн = активность за последние 45 секунд. Всего в сети: {online.length}.
        </p>
      </section>

      <section>
        <SectionTitle>Аккаунты · {accounts.length}</SectionTitle>
        <div className="bg-surface border border-line rounded-2xl overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-line text-[10px] uppercase tracking-widest text-muted">
            <span className="col-span-3">Ник</span>
            <span className="col-span-4">Email</span>
            <span className="col-span-2">Роль</span>
            <span className="col-span-3 text-right">Регистрация</span>
          </div>
          {accounts.map((a) => (
            <div key={a.id} className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-line/50 last:border-0 items-center text-sm">
              <span className="col-span-3 font-semibold flex items-center gap-2">
                {onlineKeys.has(`u:${a.id}`) && <span className="w-2 h-2 rounded-full bg-acid shrink-0" />}
                {a.name}
              </span>
              <span className="col-span-4 text-muted truncate">{a.email}</span>
              <span className="col-span-2">
                <span
                  className={`text-[10px] uppercase tracking-widest font-bold ${a.role === "admin" ? "text-danger" : "text-muted"}`}
                >
                  {a.role === "admin" ? "админ" : "игрок"}
                </span>
              </span>
              <span className="col-span-3 text-right text-xs text-muted tabular-nums">
                {new Date(a.createdAt).toLocaleDateString("ru-RU")}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-2">
          Точка = пользователь онлайн прямо сейчас. Список и онлайн-статусы читаются из localStorage —
          при переезде на бэкенд заменяются API-вызовами.
        </p>
      </section>
    </div>
  );
}

/* ---------- приложение ---------- */

export default function App() {
  const { page } = useApp();
  return (
    <div className="min-h-dvh">
      <Header />
      {page.view === "home" && <Home />}
      {page.view === "blogger" && <BloggerPage id={page.id} />}
      {page.view === "drop" && <DropPage id={page.id} />}
      {page.view === "profile" && <Profile />}
      {page.view === "auth" && <AuthPage />}
      {page.view === "account" && <AccountPage />}
      {page.view === "admin" && <AdminPage />}
      {page.view === "leaderboard" && <LeaderboardPage />}
      <footer className="border-t border-line mt-12 py-8 text-center text-xs text-muted">
        АРЕНАЛЕГЕНД · MVP · данные хранятся локально в твоём браузере
      </footer>
      <Toaster theme="dark" position="bottom-center" />
    </div>
  );
}
