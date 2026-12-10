import { createClient } from "@supabase/supabase-js";

// The publishable key is made to be public: Row Level Security protects the data.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://ocrolignacrcsvdembik.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_C5BJj4ZB5trdfZmVjuYDHA_TaDMX7ix",
);

export type Bill = {
  id: string;
  nick: string;
  title: string;
  amount: number;
  excuse: string;
  thanks: string;
  before_text: string;
  after_text: string;
  bonus: string;
};

export const money = (n: number) => "S$" + n.toLocaleString("en-US");

/** "10 Dec, 8:35 pm", always in Singapore time. */
export const when = (at: string | number) =>
  new Date(at).toLocaleString("en-SG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Singapore",
  });
