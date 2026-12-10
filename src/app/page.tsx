"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mascot } from "@/components/Mascot";
import { MoneyRain } from "@/components/MoneyRain";

const BILLS = [
  { nick: "@caifan_king", amount: "S$18", title: "Cai fan", excuse: "Auntie charged me extra for the gravy." },
  { nick: "@ramenfund", amount: "S$2,400", title: "Room rent", excuse: "My landlord says good vibes are not a currency." },
  { nick: "@coe_dreamer", amount: "S$106,000", title: "COE", excuse: "I just want to drive to JB for petrol." },
  { nick: "@pearlgirl", amount: "S$38", title: "Bubble tea debt", excuse: "I said “last one” eleven times this week." },
];

const pill = "flex min-h-12 items-center justify-center rounded-full border-[3px] border-black px-4 text-center font-bold active:translate-y-1";

export default function Home() {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTurn((t) => t + 1), 2400);
    return () => clearInterval(timer);
  }, []);
  const bill = BILLS[turn % BILLS.length];

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <MoneyRain />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
        <div className="animate-wiggle font-display text-2xl text-gold sm:text-3xl">Bored Billionaires</div>
        <Link href="/join?mode=login" className={`${pill} bg-white text-black shadow-[4px_4px_0_#000]`}>
          Log in
        </Link>
      </header>

      <main className="relative mx-auto flex max-w-6xl flex-col items-center gap-12 px-5 pb-12 lg:flex-row lg:items-start lg:justify-between">
        <section className="w-full max-w-xl">
          <p className="inline-block -rotate-2 rounded-full border-[3px] border-black bg-[#d7263d] px-4 py-1 text-sm font-bold">
            Made in Singapore 🇸🇬
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[1.08] sm:text-6xl">
            <span className="text-gold">Huat ah!</span> You&apos;re a billionaire now.
          </h1>
          <p className="mt-4 text-xl">
            Someone cannot pay for their cai fan. You have S$1,000,000,000. Swipe right and settle it for them lah.
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-3xl border-4 border-black bg-gold p-5 text-black shadow-[7px_7px_0_#000]">
              <h2 className="font-display text-2xl">I&apos;m a Towkay 🤑</h2>
              <p className="flex-1">Pay strangers&apos; bills and collect their thank-you notes.</p>
              <Link href="/swipe" className={`${pill} bg-black text-white`}>
                Play now, no sign-up
              </Link>
              <Link href="/join?role=billionaire" className={`${pill} bg-white`}>
                Sign up for my wallet
              </Link>
            </div>
            <div className="flex flex-col gap-3 rounded-3xl border-4 border-black bg-white p-5 text-black shadow-[7px_7px_0_#000]">
              <h2 className="font-display text-2xl">I&apos;m broke lah 🥲</h2>
              <p className="flex-1">Post your bill and let a towkay chope it.</p>
              <span className="self-start rotate-2 rounded-full bg-[#b00e2a] px-3 py-1 text-sm font-bold text-white">COMING SOON</span>
              <Link href="/join?role=broke" className={`${pill} bg-pink`}>
                Join the queue
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Preview of bills being paid" className="w-full max-w-[320px]">
          <div className="relative h-[380px]">
            <div className="absolute inset-0 rotate-6 rounded-3xl border-4 border-black bg-[#d7263d]" />
            <div className="absolute inset-0 -rotate-3 rounded-3xl border-4 border-black bg-gold" />
            <div key={turn} className="absolute inset-0 flex animate-pop flex-col gap-3 rounded-3xl border-4 border-black bg-white p-6 text-black">
              <div className="flex items-center justify-between gap-2 text-sm font-bold">
                <span className="rounded-full bg-[#b00e2a] px-3 py-1 text-white">VERY OVERDUE</span>
                <span>{bill.nick}</span>
              </div>
              <div className="mt-3 font-display text-5xl leading-none">{bill.amount}</div>
              <div className="text-2xl font-bold">{bill.title}</div>
              <p className="border-t-4 border-dashed border-black pt-4 text-lg leading-snug">{bill.excuse}</p>
              <div className="absolute inset-x-0 bottom-6 flex justify-center">
                <div className="animate-slam rounded-2xl border-8 border-[#0a6b36] px-5 font-display text-5xl text-[#0a6b36]" style={{ animationDelay: "0.9s" }}>
                  PAID!
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-center">
            <Mascot mood={turn % 2 ? "happy" : "sad"} />
          </div>
        </section>
      </main>

      <p className="relative pb-6 text-center text-sm">Fake money only. No real wallets were harmed.</p>
    </div>
  );
}
