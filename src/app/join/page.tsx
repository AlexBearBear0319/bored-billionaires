"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { fetchProfile, logOut, type Profile, type Role } from "@/lib/account";
import { supabase } from "@/lib/supabase";

const ROLES: { value: Role; label: string; hint: string }[] = [
  { value: "billionaire", label: "Towkay 🤑", hint: "S$1,000,000,000 wallet" },
  { value: "broke", label: "Broke lah 🥲", hint: "Coming soon" },
];

const input = "min-h-12 rounded-xl border-[3px] border-black px-3 text-base font-normal";
const button = "min-h-12 rounded-full border-[3px] border-black px-5 font-bold";

export default function Join() {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [role, setRole] = useState<Role>("billionaire");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [me, setMe] = useState<Profile | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setMode(query.get("mode") === "login" ? "login" : "signup");
    setRole(query.get("role") === "broke" ? "broke" : "billionaire");
    setMessage("");
    fetchProfile().then(setMe);
  }, []);

  const enter = (profile: Profile) => router.push(profile.role === "broke" ? "/soon" : "/swipe");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password, options: { data: { role, display_name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message);
    } else if (!data.session) {
      setMessage("Check your email and click the link, then log in.");
    } else {
      const profile = await fetchProfile();
      if (profile) {
        setPassword("");
        enter(profile);
      } else {
        setMessage("Could not open your wallet. Try logging in again.");
      }
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-8">
      <div className="flex w-full max-w-md animate-pop flex-col gap-3 rounded-[28px] border-[5px] border-black bg-white p-6 text-black shadow-[10px_10px_0_#000]">
        <Link href="/" className="self-start text-sm font-bold underline">
          Back home
        </Link>

        {me ? (
          <>
            <h1 className="font-display text-3xl">Welcome back, {me.display_name}</h1>
            <button onClick={() => enter(me)} className={`${button} bg-gold`}>
              Continue
            </button>
            <button
              onClick={async () => {
                await logOut();
                setMe(null);
              }}
              className={button}
            >
              Log out
            </button>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <h1 className="font-display text-4xl">{mode === "signup" ? "Join us lah" : "Welcome back"}</h1>
            {mode === "signup" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      aria-pressed={role === r.value}
                      onClick={() => setRole(r.value)}
                      className={`rounded-2xl border-[3px] border-black p-3 text-left ${role === r.value ? "bg-gold shadow-[4px_4px_0_#000]" : "bg-white"}`}
                    >
                      <span className="block font-bold">{r.label}</span>
                      <span className="block text-xs">{r.hint}</span>
                    </button>
                  ))}
                </div>
                <label className="flex flex-col gap-1 text-sm font-bold">
                  Nickname
                  <input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className={input} />
                </label>
              </>
            )}
            <label className="flex flex-col gap-1 text-sm font-bold">
              Email
              <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">
              Password (6 or more characters)
              <input
                required
                type="password"
                minLength={6}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={input}
              />
            </label>
            {message && (
              <p role="alert" className="text-sm font-bold text-[#b00e2a]">
                {message}
              </p>
            )}
            <button type="submit" disabled={busy} className={`${button} bg-pink disabled:opacity-60`}>
              {busy ? "One moment..." : mode === "signup" ? "Sign up" : "Log in"}
            </button>
            <button type="button" onClick={() => setMode(mode === "signup" ? "login" : "signup")} className="min-h-11 text-sm font-bold underline">
              {mode === "signup" ? "I already have an account" : "I need an account"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
