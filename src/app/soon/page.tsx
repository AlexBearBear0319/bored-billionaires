"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logOut } from "@/lib/account";

const button = "flex min-h-13 items-center rounded-full border-[3px] border-black px-6 font-bold text-black shadow-[4px_4px_0_#000]";

export default function ComingSoon() {
  const router = useRouter();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-5 text-center">
      <div className="animate-bob text-8xl" aria-hidden="true">
        🧋
      </div>
      <h1 className="font-display text-5xl text-gold">Coming soon lah!</h1>
      <p className="max-w-md text-lg">
        The broke side is still queueing. Soon you can post your bill and let a towkay settle it for you. Chope your spot first.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className={`${button} bg-gold`}>
          Back home
        </Link>
        <button
          onClick={async () => {
            await logOut();
            router.push("/");
          }}
          className={`${button} bg-white`}
        >
          Log out
        </button>
      </div>
    </main>
  );
}
