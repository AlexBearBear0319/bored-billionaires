"use client";

import { useState, type FormEvent } from "react";
import { supabase, type Bill } from "@/lib/supabase";

const FIELDS = [
  { key: "nick", label: "Your nickname", placeholder: "brokebutcute", max: 25 },
  { key: "title", label: "What is the bill?", placeholder: "Bubble tea debt", max: 60 },
  { key: "amount", label: "How much? ($)", placeholder: "38", max: 7 },
  { key: "excuse", label: "Your best excuse", placeholder: "The pearls called to me", max: 160 },
  { key: "thanks", label: "Thank-you note for whoever pays", placeholder: "You saved my whole week!", max: 220 },
] as const;

const EMPTY = { nick: "", title: "", amount: "", excuse: "", thanks: "" };

export function PostBillModal({ onClose, onPosted }: { onClose: () => void; onPosted: (bill: Bill) => void }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nick = form.nick.trim().replace(/^@/, "");
    const title = form.title.trim();
    const excuse = form.excuse.trim();
    const thanks = form.thanks.trim();
    const amount = Math.round(Number(form.amount));
    if (!nick || !title || !excuse || !(amount >= 1 && amount <= 1_000_000)) {
      setError("Fill in the first four. Amount from $1 to $1,000,000. Billionaires are picky.");
      return;
    }
    setSending(true);
    const { data, error } = await supabase
      .from("bills")
      .insert({ nick: `@${nick}`, title, amount, excuse, ...(thanks ? { thanks } : {}) })
      .select()
      .single();
    setSending(false);
    if (error) {
      setError("The penthouse did not answer. Try again.");
      return;
    }
    setForm(EMPTY);
    onPosted(data as Bill);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Post your bill" className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-5">
      <form onSubmit={submit} className="mx-auto flex w-full max-w-md animate-pop flex-col gap-3 rounded-[28px] border-[5px] border-black bg-white p-6 text-black shadow-[10px_10px_0_var(--color-pink)]">
        <h2 className="font-display text-4xl">Beg a billionaire</h2>
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-1 text-sm font-bold">
            {f.label}
            <input
              value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              placeholder={f.placeholder}
              maxLength={f.max}
              inputMode={f.key === "amount" ? "numeric" : "text"}
              className="min-h-11 rounded-lg border-[3px] border-black px-3 text-base font-normal"
            />
          </label>
        ))}
        <p className="text-xs text-neutral-600">Make it up. Never type real or private details.</p>
        {error && <p role="alert" className="text-sm font-bold text-[#b00e2a]">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="min-h-12 rounded-full border-[3px] border-black px-5 font-bold">
            Never mind
          </button>
          <button type="submit" disabled={sending} className="min-h-12 flex-1 rounded-full border-[3px] border-black bg-pink font-bold disabled:opacity-60">
            {sending ? "Sending..." : "Send to the penthouse"}
          </button>
        </div>
      </form>
    </div>
  );
}
