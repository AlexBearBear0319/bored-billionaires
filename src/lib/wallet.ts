// Your billionaire identity lives in the browser, so nobody has to sign up.
const NAMES = [
  "Sir Chad Moneybags III",
  "Lady Yachtsworth",
  "Baron Von Cash",
  "Duke Dividend",
  "Countess Crypto",
  "Lord Cashmere",
  "Dame Diamond Hands",
  "Count Compound",
];
const KEY = "bored-billionaire";

export const FORTUNE = 1_000_000_000;

export type Wallet = {
  name: string;
  paid: { id: string; amount: number }[];
  posted: string[];
};

export function saveWallet(wallet: Wallet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(wallet));
  } catch {
    // private browsing: the wallet just lasts until the tab closes
  }
}

export function loadWallet(): Wallet {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Wallet;
  } catch {
    // fall through to a fresh billionaire
  }
  const wallet: Wallet = {
    name: NAMES[Math.floor(Math.random() * NAMES.length)],
    paid: [],
    posted: [],
  };
  saveWallet(wallet);
  return wallet;
}

export const spent = (wallet: Wallet | null) =>
  wallet?.paid.reduce((sum, p) => sum + p.amount, 0) ?? 0;
