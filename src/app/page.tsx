"use client";

import confetti from "canvas-confetti";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BillCard, type Direction } from "@/components/BillCard";
import { LiveFeed } from "@/components/LiveFeed";
import { Mascot, type Mood } from "@/components/Mascot";
import { MoneyRain } from "@/components/MoneyRain";
import { PaidModal } from "@/components/PaidModal";
import { PostBillModal } from "@/components/PostBillModal";
import { money, supabase, type Bill } from "@/lib/supabase";
import { FORTUNE, loadWallet, saveWallet, spent, type Wallet } from "@/lib/wallet";

const YES = [
  "That was lunch money. For my lunch's lunch.",
  "My accountant just fainted.",
  "Fine. Don't tell the other billionaires.",
  "I found more than that in my other pants.",
];
const NO = [
  "Have you tried being born rich?",
  "Sorry, I have a rocket payment due.",
  "My money is very shy.",
  "Can you pay me instead?",
];

const bigButton = "min-h-16 flex-1 rounded-full border-4 border-black text-xl font-bold text-black shadow-[5px_5px_0_#000] active:translate-y-1";
const topButton = "flex min-h-13 items-center rounded-2xl border-[3px] border-black px-4 font-bold text-black shadow-[4px_4px_0_#000] active:translate-y-1";

export default function Home() {
  const [deck, setDeck] = useState<Bill[]>([]);
  const [turn, setTurn] = useState(0);
  const [direction, setDirection] = useState<Direction>("right");
  const [mood, setMood] = useState<Mood>("idle");
  const [quote, setQuote] = useState("I am SO bored. Show me a bill.");
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [paidBill, setPaidBill] = useState<Bill | null>(null);
  const [posting, setPosting] = useState(false);
  const [demo, setDemo] = useState(true);
  const [problem, setProblem] = useState("");
  const lastSwipe = useRef(0);

  useEffect(() => {
    setWallet(loadWallet());

    supabase
      .from("bills")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setProblem("Could not load the bills. Refresh to try again.");
        else setDeck(data as Bill[]);
      });

    // Bills posted by other people jump in as the next card.
    const channel = supabase
      .channel(`bills-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "bills" }, ({ new: row }) => {
        const bill = row as Bill;
        setDeck((old) => (old.some((b) => b.id === bill.id) ? old : [...old.slice(0, 1), bill, ...old.slice(1)]));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const swipe = useCallback(
    (way: Direction, isDemo = false) => {
      const bill = deck[0];
      if (!bill || Date.now() - lastSwipe.current < 450) return;
      lastSwipe.current = Date.now();

      const paying = way === "right";
      const lines = paying ? YES : NO;
      setDirection(way);
      setMood(paying ? "sad" : "happy");
      setQuote(lines[turn % lines.length]);
      setTurn(turn + 1);
      setDeck([...deck.slice(1), bill]);
      if (!paying) return;

      confetti({ particleCount: 130, spread: 90, origin: { y: 0.65 }, colors: ["#8bf0ae", "#ffc933", "#ff5ca8", "#ffffff"] });
      // The self-playing demo never writes to the database.
      if (isDemo) return;

      const current = wallet ?? loadWallet();
      const next = { ...current, paid: [{ id: bill.id, amount: bill.amount }, ...current.paid] };
      setWallet(next);
      saveWallet(next);
      setPaidBill(bill);
      supabase
        .from("payments")
        .insert({ bill_id: bill.id, payer: next.name })
        .then(({ error }) => {
          if (error) setProblem("Your payment bounced. Try again.");
        });
    },
    [deck, turn, wallet],
  );

  // Cards swipe by themselves until the visitor touches the page.
  useEffect(() => {
    if (!demo || deck.length === 0) return;
    const timer = setTimeout(() => swipe(turn % 3 === 2 ? "left" : "right", true), 2200);
    return () => clearTimeout(timer);
  }, [demo, deck.length, turn, swipe]);

  function posted(bill: Bill) {
    const current = wallet ?? loadWallet();
    const next = { ...current, posted: [bill.id, ...current.posted] };
    setWallet(next);
    saveWallet(next);
    setDeck((old) => [bill, ...old.filter((b) => b.id !== bill.id)]);
    setTurn((t) => t + 1);
    setMood("happy");
    setQuote("Ooh, a fresh one.");
    setPosting(false);
  }

  const fortune = FORTUNE - spent(wallet);
  const bill = deck[0];

  return (
    <div
      onPointerDownCapture={() => setDemo(false)}
      onKeyDownCapture={() => setDemo(false)}
      className="relative min-h-dvh overflow-x-hidden"
    >
      <MoneyRain />

      <header className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-10">
        <div className="animate-wiggle font-display text-3xl text-gold">Bored Billionaires</div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border-[3px] border-black bg-white px-4 py-1 text-black shadow-[4px_4px_0_#000]">
            <div className="text-xs">You are {wallet?.name ?? "very rich"}</div>
            <div className="font-display text-xl">{money(fortune)}</div>
          </div>
          <Link href="/deeds" className={`${topButton} bg-mint`}>
            My good deeds ({wallet?.paid.length ?? 0})
          </Link>
          <button onClick={() => setPosting(true)} className={`${topButton} bg-pink`}>
            Post your bill
          </button>
        </div>
      </header>

      <main className="relative flex flex-col items-center gap-10 px-5 pb-10 pt-2 lg:flex-row lg:items-start lg:justify-center lg:gap-14">
        <section className="w-full max-w-sm text-center lg:text-left">
          <h1 className="font-display text-4xl leading-tight lg:text-6xl">You&apos;re a billionaire now.</h1>
          <p className="mt-3 text-lg">Strangers have bills. Swipe right to pay them. Swipe left to be a monster.</p>
          <div className="hidden lg:block">
            <p className="mt-5 rounded-3xl border-[3px] border-black bg-white p-4 font-bold text-black shadow-[5px_5px_0_#000]">{quote}</p>
            <div className="mt-4 flex justify-center">
              <Mascot mood={mood} />
            </div>
          </div>
        </section>

        <section className="w-full max-w-[340px]">
          <div className="relative h-[440px]">
            <div className="absolute inset-0 rotate-6 rounded-3xl border-4 border-black bg-pink" />
            <div className="absolute inset-0 -rotate-3 rounded-3xl border-4 border-black bg-gold" />
            <AnimatePresence custom={direction}>
              {bill && <BillCard key={`${bill.id}-${turn}`} bill={bill} direction={direction} onSwipe={swipe} />}
            </AnimatePresence>
          </div>
          <div className="mt-8 flex gap-4">
            <button onClick={() => swipe("left")} className={`${bigButton} bg-white`}>
              Ew, no
            </button>
            <button onClick={() => swipe("right")} className={`${bigButton} bg-gold`}>
              Pay it
            </button>
          </div>
          {problem && (
            <p role="alert" className="mt-4 rounded-xl bg-white p-3 text-center font-bold text-[#b00e2a]">
              {problem}
            </p>
          )}
          <p className="mt-6 rounded-3xl border-[3px] border-black bg-white p-4 text-center font-bold text-black lg:hidden">{quote}</p>
        </section>

        <LiveFeed />
      </main>

      {paidBill && <PaidModal bill={paidBill} fortune={fortune} onClose={() => setPaidBill(null)} />}
      {posting && <PostBillModal onClose={() => setPosting(false)} onPosted={posted} />}
    </div>
  );
}
