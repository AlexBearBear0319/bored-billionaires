"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { money, supabase, type Bill } from "@/lib/supabase";
import { FORTUNE, loadWallet, spent, type Wallet } from "@/lib/wallet";

function SadFace() {
  return (
    <svg viewBox="0 0 120 120" className="size-24" aria-hidden="true">
      <ellipse cx="60" cy="22" rx="36" ry="15" fill="#4A5A70" />
      <path d="M42 40 l-4 12 M60 42 l-4 12 M78 40 l-4 12" stroke="#1F6FC0" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="84" r="30" fill="#FFD3A8" stroke="#111" strokeWidth="5" />
      <circle cx="50" cy="78" r="4" fill="#111" />
      <circle cx="70" cy="78" r="4" fill="#111" />
      <path d="M48 100 Q60 88 72 100" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function HappyFace() {
  return (
    <svg viewBox="0 0 120 120" className="size-24 animate-bob" aria-hidden="true">
      <path d="M18 24 l10 12 M60 8 l0 18 M102 24 l-10 12" stroke="#111" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="74" r="38" fill="#FFD3A8" stroke="#111" strokeWidth="5" />
      <path d="M40 66 q8 -12 16 0 M64 66 q8 -12 16 0" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 82 Q60 112 80 82 Z" fill="#111" />
    </svg>
  );
}

const panel = "flex flex-col items-center gap-2 rounded-2xl border-4 border-black p-4 text-center text-black";

export default function Deeds() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [bills, setBills] = useState<Bill[] | null>(null);
  const [pick, setPick] = useState(0);
  const [bragLabel, setBragLabel] = useState("Brag to a friend");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const mine = loadWallet();
    const ids = [...new Set(mine.paid.map((p) => p.id))];
    setWallet(mine);
    setPick(0);
    setBragLabel("Brag to a friend");
    supabase
      .from("bills")
      .select("*")
      .in("id", ids)
      .then(({ data, error }) => {
        if (error) {
          setProblem("Could not load your good deeds. Refresh to try again.");
          return;
        }
        const byId = new Map((data as Bill[]).map((b) => [b.id, b]));
        setBills(ids.flatMap((id) => byId.get(id) ?? []));
      });
  }, []);

  const story = bills?.[pick];
  const total = spent(wallet);

  async function brag() {
    const text = `I just paid ${money(total)} of strangers' bills on Bored Billionaires. ${window.location.origin}`;
    try {
      await navigator.clipboard.writeText(text);
      setBragLabel("Link copied. Go be insufferable.");
    } catch {
      setBragLabel("Copy failed. Brag out loud instead.");
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8">
      <Link href="/" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-bold">
        Back to the bills
      </Link>
      <h1 className="mt-4 font-display text-5xl">Look what you did.</h1>

      {problem && <p role="alert" className="mt-4 font-bold">{problem}</p>}
      {!bills && !problem && <p className="mt-4">Counting your good deeds...</p>}

      {bills?.length === 0 && (
        <>
          <p className="mt-4 text-xl">Nothing. You have paid zero bills. Monster.</p>
          <Link href="/" className="mt-5 inline-flex min-h-13 items-center rounded-full border-[3px] border-black bg-gold px-8 text-lg font-bold text-black">
            Fix that
          </Link>
        </>
      )}

      {bills && story && (
        <>
          <p className="mt-2 text-lg">
            You spent {money(total)}, which is {((total / FORTUNE) * 100).toFixed(4)}% of your fortune. For them, it was everything.
          </p>
          <div className="mt-7 flex flex-col gap-8 md:flex-row md:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div key={story.id} className="-rotate-1 animate-pop rounded-2xl border-4 border-black bg-[#fff6c7] px-6 py-5 font-hand text-black shadow-[8px_8px_0_#000]">
                <div className="text-2xl">Dear stranger,</div>
                <div className="my-2 break-words text-3xl leading-tight">{story.thanks}</div>
                <div className="text-right text-2xl">Love, {story.nick}</div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className={`${panel} bg-[#c9d6e3]`}>
                  <div className="text-sm font-bold">BEFORE YOU</div>
                  <SadFace />
                  <div className="font-medium">{story.before_text}</div>
                </div>
                <div className={`${panel} bg-gold`}>
                  <div className="text-sm font-bold">AFTER YOU</div>
                  <HappyFace />
                  <div className="font-medium">{story.after_text}</div>
                </div>
              </div>
              <p className="text-lg font-bold text-mint">Also: {story.bonus}</p>
            </div>

            <aside className="flex flex-col gap-3 md:w-72">
              <h2 className="text-xl font-bold">Your receipts</h2>
              {bills.map((b, i) => (
                <button
                  key={b.id}
                  onClick={() => setPick(i)}
                  aria-pressed={i === pick}
                  className={`rounded-2xl border-[3px] border-black px-4 py-2 text-left text-black shadow-[4px_4px_0_#000] ${i === pick ? "bg-gold" : "bg-white"}`}
                >
                  <span className="block text-sm font-bold">
                    {b.title} for {b.nick}
                  </span>
                  <span className="block font-display text-2xl">{money(b.amount)}</span>
                </button>
              ))}
              <button onClick={brag} className="min-h-13 rounded-full border-[3px] border-black bg-pink px-4 font-bold text-black">
                {bragLabel}
              </button>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
