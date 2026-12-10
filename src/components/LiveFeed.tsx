"use client";

import confetti from "canvas-confetti";
import { useEffect, useState } from "react";
import { money, supabase, when } from "@/lib/supabase";
import { loadWallet } from "@/lib/wallet";

type Payment = {
  id: string;
  payer: string;
  bill_id: string;
  created_at: string;
  bills: { nick: string; amount: number } | null;
};

const COLUMNS = "id, payer, bill_id, created_at, bills(nick, amount)";
const KEEP = 50;

/** Payment history: every payment shows up on every screen through Supabase Realtime. */
export function LiveFeed() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [yours, setYours] = useState("");

  useEffect(() => {
    supabase
      .from("payments")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      .limit(KEEP)
      .then(({ data }) => setPayments((data ?? []) as unknown as Payment[]));

    const channel = supabase
      .channel(`payments-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "payments" }, async ({ new: row }) => {
        const { data } = await supabase.from("payments").select(COLUMNS).eq("id", row.id).single();
        if (!data) return;
        const payment = data as unknown as Payment;
        setPayments((old) => [payment, ...old.filter((p) => p.id !== payment.id)].slice(0, KEEP));
        if (loadWallet().posted.includes(payment.bill_id)) {
          setYours(`${payment.payer} just paid YOUR bill!`);
          confetti({ particleCount: 220, spread: 120, origin: { y: 0.4 } });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <aside className="w-full max-w-sm lg:w-72">
      <h2 className="mb-3 flex items-center gap-2 text-xl font-bold">
        <span className="size-3.5 animate-pulse rounded-full bg-pink" />
        Who paid, and when
      </h2>
      {yours && (
        <p role="status" className="mb-3 animate-pop rounded-2xl border-[3px] border-black bg-gold p-3 font-bold text-black">
          {yours}
        </p>
      )}
      <ul className="flex max-h-[460px] flex-col gap-3 overflow-y-auto pr-1">
        {payments.map((p) => (
          <li key={p.id} className="shrink-0 animate-pop rounded-2xl border-2 border-mint bg-moneydark px-4 py-3">
            <div className="text-sm">
              {p.payer} paid {p.bills?.nick}
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="font-display text-2xl text-gold">{p.bills ? money(p.bills.amount) : ""}</span>
              <time dateTime={p.created_at} className="text-xs text-mint">
                {when(p.created_at)}
              </time>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
