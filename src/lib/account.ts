import { supabase } from "./supabase";
import { setWalletOwner } from "./wallet";

export type Role = "billionaire" | "broke";
export type Profile = { id: string; role: Role; display_name: string; balance: number };

/** The signed-in user's profile and wallet, or null for guests. */
export async function fetchProfile(): Promise<Profile | null> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  setWalletOwner(user?.id ?? null);
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, display_name, balance")
    .eq("id", user.id)
    .maybeSingle();
  return profile as Profile | null;
}

export async function logOut() {
  await supabase.auth.signOut();
  setWalletOwner(null);
}
