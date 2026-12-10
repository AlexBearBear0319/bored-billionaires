"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import { money, type Bill } from "@/lib/supabase";

export type Direction = "left" | "right";

const variants = {
  enter: { scale: 0.6, opacity: 0, x: 0 },
  center: { scale: 1, opacity: 1, x: 0 },
  exit: (direction: Direction) => ({
    x: direction === "right" ? 700 : -700,
    opacity: 0,
    transition: { duration: 0.6 },
  }),
};

const stamp =
  "pointer-events-none absolute top-40 whitespace-nowrap rounded-2xl border-8 bg-white px-5 font-display text-6xl";

export function BillCard({
  bill,
  direction,
  onSwipe,
}: {
  bill: Bill;
  direction: Direction;
  onSwipe: (direction: Direction) => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-22, 22]);
  const paid = useTransform(x, [10, 100], [0, 1]);
  const nope = useTransform(x, [-100, -10], [1, 0]);

  return (
    <motion.article
      className="absolute inset-0 flex cursor-grab touch-none select-none flex-col gap-3 rounded-3xl border-4 border-black bg-white p-6 text-black active:cursor-grabbing"
      style={{ x, rotate }}
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > 100) onSwipe("right");
        else if (info.offset.x < -100) onSwipe("left");
      }}
    >
      <div className="flex items-center justify-between gap-2 text-sm font-bold">
        <span className="rounded-full bg-[#b00e2a] px-3 py-1 text-white">VERY OVERDUE</span>
        <span className="truncate">{bill.nick}</span>
      </div>
      <div className="mt-4 font-display text-6xl leading-none sm:text-7xl">{money(bill.amount)}</div>
      <h2 className="break-words text-2xl font-bold leading-tight">{bill.title}</h2>
      <p className="break-words border-t-4 border-dashed border-black pt-4 text-lg leading-snug">{bill.excuse}</p>
      <div className="mt-auto text-center text-xs text-neutral-500">Drag me left or right</div>
      <motion.div aria-hidden="true" className={`${stamp} left-10 -rotate-12 border-[#0a6b36] text-[#0a6b36]`} style={{ opacity: paid }}>
        PAID!
      </motion.div>
      <motion.div aria-hidden="true" className={`${stamp} left-5 rotate-12 border-[#b00e2a] text-[#b00e2a]`} style={{ opacity: nope }}>
        EW, NO
      </motion.div>
    </motion.article>
  );
}
