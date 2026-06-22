"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, TrashIcon } from "@heroicons/react/24/outline";
import { STORAGE_KEYS, readJson, writeJson } from "@/lib/storage";

type KanbanStatus = "todo" | "progress" | "done";

interface KanbanCard {
  id: string;
  title: string;
  notes: string;
  tag: string;
  rating: string;
  status: KanbanStatus;
  createdAt: string;
}

const COLUMNS: Array<{ id: KanbanStatus; title: string; subtitle: string }> = [
  { id: "todo", title: "Todo", subtitle: "Problems and drills queued next" },
  { id: "progress", title: "In progress", subtitle: "Active attempts and upsolves" },
  { id: "done", title: "Done", subtitle: "Solved, reviewed, or retired" },
];

const STATUS_ORDER: KanbanStatus[] = ["todo", "progress", "done"];

export function StudioClient() {
  const [cards, setCards] = useState<KanbanCard[]>([]);

  useEffect(() => {
    setCards(readJson<KanbanCard[]>(STORAGE_KEYS.kanbanCards, []));
  }, []);

  const grouped = useMemo(() => {
    return COLUMNS.reduce<Record<KanbanStatus, KanbanCard[]>>(
      (acc, column) => {
        acc[column.id] = cards.filter((card) => card.status === column.id);
        return acc;
      },
      { todo: [], progress: [], done: [] },
    );
  }, [cards]);

  function persist(nextCards: KanbanCard[]) {
    setCards(nextCards);
    writeJson(STORAGE_KEYS.kanbanCards, nextCards);
  }

  function addCard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
      return;
    }

    const nextCard: KanbanCard = {
      id: crypto.randomUUID(),
      title,
      notes: String(formData.get("notes") ?? "").trim(),
      tag: String(formData.get("tag") ?? "").trim() || "practice",
      rating: String(formData.get("rating") ?? "").trim() || "unrated",
      status: "todo",
      createdAt: new Date().toISOString(),
    };

    persist([nextCard, ...cards]);
    event.currentTarget.reset();
  }

  function moveCard(cardId: string, direction: -1 | 1) {
    persist(
      cards.map((card) => {
        if (card.id !== cardId) {
          return card;
        }

        const currentIndex = STATUS_ORDER.indexOf(card.status);
        const nextStatus = STATUS_ORDER[Math.min(STATUS_ORDER.length - 1, Math.max(0, currentIndex + direction))];
        return { ...card, status: nextStatus };
      }),
    );
  }

  function deleteCard(cardId: string) {
    persist(cards.filter((card) => card.id !== cardId));
  }

  return (
    <div className="space-y-6">
      <section className="surface rounded-lg p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Kanban studio</p>
            <h2 className="mt-2 text-3xl font-black text-white">Organize your practice pipeline</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Turn recommendations, upsolves, and revision tasks into cards. Everything stays local in your browser.
            </p>
          </div>
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
            {COLUMNS.map((column) => (
              <div key={column.id} className="border-r border-slate-800 p-3 last:border-r-0">
                <p className="text-xl font-black text-white">{grouped[column.id].length}</p>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">{column.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <form className="surface grid gap-3 rounded-lg p-4 lg:grid-cols-[1.2fr_0.8fr_0.6fr_auto]" onSubmit={addCard}>
        <input
          name="title"
          placeholder="Card title: Upsolve 1900 DP, Review binary search..."
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
        />
        <input
          name="notes"
          placeholder="Notes"
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            name="tag"
            placeholder="dp"
            className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
          <input
            name="rating"
            placeholder="1600"
            className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
        </div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white hover:bg-slate-800" type="submit">
          Add card
        </button>
      </form>

      <section className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((column) => (
          <div key={column.id} className="surface min-h-96 rounded-lg p-4">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white">{column.title}</h3>
              <p className="text-sm text-slate-400">{column.subtitle}</p>
            </div>
            <div className="space-y-3">
              {grouped[column.id].map((card) => (
                <KanbanCardView
                  key={card.id}
                  card={card}
                  onMoveLeft={() => moveCard(card.id, -1)}
                  onMoveRight={() => moveCard(card.id, 1)}
                  onDelete={() => deleteCard(card.id)}
                />
              ))}
              {grouped[column.id].length === 0 && (
                <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900 p-5 text-sm text-slate-400">
                  No cards here yet.
                </div>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function KanbanCardView({
  card,
  onMoveLeft,
  onMoveRight,
  onDelete,
}: {
  card: KanbanCard;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-950 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold text-white">{card.title}</h4>
          {card.notes && <p className="mt-1 text-sm leading-6 text-slate-300">{card.notes}</p>}
        </div>
        <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-400/10 hover:text-rose-200" type="button" onClick={onDelete} aria-label="Delete card">
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-md border border-sky-300/35 bg-sky-400/10 px-2 py-1 text-xs font-semibold text-sky-200">
          {card.tag}
        </span>
        <span className="rounded-md border border-amber-300/35 bg-amber-400/10 px-2 py-1 text-xs font-semibold text-amber-200">
          {card.rating}
        </span>
      </div>
      <div className="mt-4 flex justify-between">
        <button className="rounded-md border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 disabled:opacity-30" type="button" onClick={onMoveLeft} disabled={card.status === "todo"} aria-label="Move left">
          <ArrowLeftIcon className="h-4 w-4" />
        </button>
        <button className="rounded-md border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 disabled:opacity-30" type="button" onClick={onMoveRight} disabled={card.status === "done"} aria-label="Move right">
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
