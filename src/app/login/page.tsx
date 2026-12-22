"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { homeFor, useSession } from "@/lib/session";
import { Field, inputClass, Message, PrimaryButton } from "@/components/factory/ui";

export default function LoginPage() {
  const { login } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("Entrando...");
    try {
      const session = await login(email, password);
      router.replace(homeFor(session.roleCode));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível entrar.");
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4">
      <form onSubmit={(event) => void onSubmit(event)} className="w-80 max-w-full shrink-0 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <img src="/salgadostrigo-logo/icon-192x192.png" alt="" className="size-9 rounded-xl" />
          <div>
            <h1 className="text-base font-semibold">Salgados Trigo</h1>
            <p className="text-xs text-muted-foreground">Fábrica e pedidos do vendedor</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-xs">
            E-mail
            <input className="h-9 rounded-[10px] border border-input bg-card px-3 text-sm" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            Senha
            <input className="h-9 rounded-[10px] border border-input bg-card px-3 text-sm" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <Message text={message} />
          <button type="submit" className="h-9 rounded-[10px] bg-primary text-sm font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)]">
            Entrar
          </button>
        </div>
      </form>
    </main>
  );
}
