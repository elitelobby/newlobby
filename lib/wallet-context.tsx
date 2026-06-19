"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useUser } from "@clerk/nextjs";

type Transaction = {
  id: string;
  type: "deposit" | "withdrawal" | "entry_fee" | "winning";
  amount: number;
  status: "completed" | "pending" | "failed";
  note?: string;
  created_at: string;
};

type WalletContextType = {
  balance: number;
  transactions: Transaction[];
  deductFee: (amount: number, note: string) => boolean;
  addFunds: (amount: number, note: string) => void;
  canAfford: (amount: number) => boolean;
  refreshWallet: () => Promise<void>;
};

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [balance, setBalance] = useState(1000);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refreshWallet = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/wallet?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setBalance(data.balance);
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error("Error refreshing wallet:", err);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshWallet().then(() => setHydrated(true));
    } else {
      setHydrated(true);
    }
  }, [user, refreshWallet]);

  const deductFee = useCallback((amount: number, note: string): boolean => {
    if (!user) return false;
    if (balance < amount) return false;

    // Optimistic update
    const newBalance = balance - amount;
    setBalance(newBalance);

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      type: "entry_fee",
      amount: -amount,
      status: "completed",
      note,
      created_at: new Date().toISOString(),
    };
    setTransactions(prev => [tx, ...prev]);

    // Persistent update
    fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        type: "entry_fee",
        amount: -amount,
        status: "completed",
        note,
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.success) {
          setBalance(data.balance);
        }
      })
      .catch(err => console.error("Error updating wallet balance:", err));

    return true;
  }, [user, balance]);

  const addFunds = useCallback((amount: number, note: string) => {
    if (!user) return;

    // Optimistic update
    const newBalance = balance + amount;
    setBalance(newBalance);

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      type: "deposit",
      amount,
      status: "completed",
      note,
      created_at: new Date().toISOString(),
    };
    setTransactions(prev => [tx, ...prev]);

    // Persistent update
    fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        type: "deposit",
        amount,
        status: "completed",
        note,
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.success) {
          setBalance(data.balance);
        }
      })
      .catch(err => console.error("Error updating wallet balance:", err));
  }, [user, balance]);

  const canAfford = useCallback((amount: number) => balance >= amount, [balance]);

  return (
    <WalletContext.Provider value={{ balance, transactions, deductFee, addFunds, canAfford, refreshWallet }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
