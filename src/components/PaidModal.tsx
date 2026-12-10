"use client";

import Link from "next/link";
import { money, type Bill } from "@/lib/supabase";

export function PaidModal({ bill, fortune, onClose }: { bill: Bill; fortune: number; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Bill paid" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5">
      <div className="w-full max-w-md animate-pop rounded-[28px] border-[5px] border-black bg-gold p-8 text-center text-black shadow-[10px_10px_0_#000]">
        <div className="animate-slam font-display text-8xl leading-none">PAID!</div>
        <p className="mt-5 text-2xl font-bold">
          You paid {money(bill.amount)} for {bill.nick}.
        </p>
        <p className="mt-2">Your fortune fell to {money(fortune)}. You will never recover.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={onClose} className="min-h-12 flex-1 basis-40 rounded-full border-[3px] border-black bg-white font-bold">
            Pay another
          </button>
          <Link href="/deeds" onClick={onClose} className="flex min-h-12 flex-1 basis-40 items-center justify-center rounded-full border-[3px] border-black bg-black font-bold text-white">
            See their thank-you
          </Link>
        </div>
      </div>
    </div>
  );
}
