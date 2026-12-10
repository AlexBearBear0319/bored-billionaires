"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchProfile } from "@/lib/account";
import { money, supabase, when, type Bill } from "@/lib/supabase";
import { FORTUNE, loadWallet } from "@/lib/wallet";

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
const cta = "flex min-h-13 items-center justify-center rounded-full border-[3px] border-black px-6 text-center font-bold text-black";

type Receipt = { bill: Bill; at?: number };

export default function Deeds() {
  const [receipts, setReceipts] = useState<Receipt[] | null>(null);
  const [who, setWho] = useState("");
  const [shared, setShared] = useState(false);
  const [pick, setPick] = useState(0);
  const [bragLabel, setBragLabel] = useState("Copy my brag link");
  const [bragLink, setBragLink] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    async function load() {
      const query = new URLSearchParams(window.location.search);
      const ids = query.get("ids");
      let paid: { id: string; at?: number }[];
      let name: string;
      if (ids) {
        // A friend opened a brag link: show that person's good deeds.
        paid = ids.split(",").slice(0, 30).map((id) => ({ id }));
        name = (query.get("by") ?? "A mystery towkay").slice(0, 40);
      } else {
        const profile = await fetchProfile();
        const wallet = loadWallet();
        paid = wallet.paid;
        name = profile?.display_name ?? wallet.name;
      }
      setShared(Boolean(ids));
      setWho(name);
      setPick(0);
      setBragLabel("Copy my brag link");
      setBragLink("");
      setProblem("");

      const { data, error } = await supabase
        .from("bills")
        .select("*")
        .in("id", [...new Set(paid.map((p) => p.id))]);
      if (error) {
        setProblem("Could not load the good deeds. Refresh to try again.");
        return;
      }
      const byId = new Map((data as Bill[]).map((b) => [b.id, b]));
      setReceipts(
        paid.flatMap(({ id, at }) => {
          const bill = byId.get(id);
          return bill ? [{ bill, at }] : [];
        }),
      );
    }
    load();
  }, []);

  const story = receipts?.[pick]?.bill;
  const total = receipts?.reduce((sum, r) => sum + r.bill.amount, 0) ?? 0;

  async function brag() {
    const ids = receipts?.slice(0, 30).map((r) => r.bill.id).join(",");
    const link = `${window.location.origin}/deeds?by=${encodeURIComponent(who)}&ids=${ids}`;
    setBragLink(link);
    try {
      await navigator.clipboard.writeText(link);
      setBragLabel("Link copied. Send it to a friend.");
    } catch {
      setBragLabel("Copy failed. Open the link below.");
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8">
      <Link href={shared ? "/" : "/swipe"} className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-bold">
        {shared ? "Be a billionaire too" : "Back to the bills"}
      </Link>
      <h1 className="mt-4 break-words font-display text-5xl">Look what {shared ? who : "you"} did.</h1>

      {problem && <p role="alert" className="mt-4 font-bold">{problem}</p>}
      {!receipts && !problem && <p className="mt-4">Counting the good deeds...</p>}

      {receipts?.length === 0 && (
        <>
          <p className="mt-4 text-xl">Nothing. Zero bills paid. Monster.</p>
          <Link href="/swipe" className={`${cta} mt-5 inline-flex bg-gold`}>
            Fix that
          </Link>
        </>
      )}

      {receipts && story && (
        <>
          <p className="mt-2 text-lg">
            {shared
              ? `${who} spent ${money(total)} on strangers' bills. Fake money, very real thank-you notes.`
              : `${who}, you spent ${money(total)}, which is ${((total / FORTUNE) * 100).toFixed(4)}% of your fortune. For them, it was everything.`}
          </p>
          <div className="mt-7 flex flex-col gap-8 md:flex-row md:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div key={`${story.id}-${pick}`} className="-rotate-1 animate-pop rounded-2xl border-4 border-black bg-[#fff6c7] px-6 py-5 font-hand text-black shadow-[8px_8px_0_#000]">
                <div className="text-2xl">Dear {shared ? who : "stranger"},</div>
                <div className="my-2 break-words text-3xl leading-tight">{story.thanks}</div>
                <div className="text-right text-2xl">Love, {story.nick}</div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className={`${panel} bg-[#c9d6e3]`}>
                  <div className="text-sm font-bold">BEFORE</div>
                  <SadFace />
                  <div className="font-medium">{story.before_text}</div>
                </div>
                <div className={`${panel} bg-gold`}>
                  <div className="text-sm font-bold">AFTER</div>
                  <HappyFace />
                  <div className="font-medium">{story.after_text}</div>
                </div>
              </div>
              <p className="text-lg font-bold text-mint">Also: {story.bonus}</p>
            </div>

            <aside className="flex flex-col gap-3 md:w-72">
              <h2 className="text-xl font-bold">
                {shared ? "Their receipts" : "Your history"} ({receipts.length})
              </h2>
              {shared ? (
                <Link href="/" className={`${cta} bg-pink`}>
                  Your turn: be a billionaire
                </Link>
              ) : (
                <button onClick={brag} className={`${cta} bg-pink`}>
                  {bragLabel}
                </button>
              )}
              {bragLink && (
                <a href={bragLink} target="_blank" rel="noreferrer" className="text-center text-sm font-bold underline">
                  See what your friend will see
                </a>
              )}
              <div className="flex max-h-[560px] flex-col gap-3 overflow-y-auto pb-1 pr-1">
                {receipts.map(({ bill, at }, i) => (
                  <button
                    key={`${bill.id}-${i}`}
                    onClick={() => setPick(i)}
                    aria-pressed={i === pick}
                    className={`shrink-0 rounded-2xl border-[3px] border-black px-4 py-2 text-left text-black ${i === pick ? "bg-gold" : "bg-white"}`}
                  >
                    <span className="block text-sm font-bold">
                      {bill.title} for {bill.nick}
                    </span>
                    <span className="block font-display text-2xl">{money(bill.amount)}</span>
                    {at && <span className="block text-xs">Paid {when(at)}</span>}
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
