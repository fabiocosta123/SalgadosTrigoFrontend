"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiSend } from "@/lib/api";

export type Session = {
  id: number;
  name: string;
  email: string;
  roleId: number;
  roleCode: string;
};

type SessionContextValue = {
  session: Session | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<Session>;
  logout: () => Promise<void>;
};

const storageKey = "salgados-trigo-session";
const SessionContext = createContext<SessionContextValue | null>(null);

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(readSession());
    setReady(true);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      ready,
      async login(email, password) {
        const next = await apiSend<Session>("/api/login", "POST", { email, password });
        sessionStorage.setItem(storageKey, JSON.stringify(next));
        setSession(next);
        return next;
      },
      async logout() {
        try {
          await apiSend("/api/logout", "POST");
        } catch {
          // A sessão local encerra mesmo se a API não responder.
        }
        sessionStorage.removeItem(storageKey);
        setSession(null);
      },
    }),
    [session, ready],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("Sessão indisponível.");
  }
  return value;
}

export function homeFor(roleCode: string) {
  return roleCode === "vendedor" ? "/vendedor" : "/painel";
}

export function RequireSession({
  allow,
  children,
}: {
  allow: "fabrica" | "vendedor" | "qualquer";
  children: ReactNode;
}) {
  const { session, ready } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) {
      return;
    }
    if (!session) {
      router.replace("/login");
      return;
    }
    if (allow === "vendedor" && session.roleCode !== "vendedor") {
      router.replace("/painel");
    }
    if (allow === "fabrica" && session.roleCode === "vendedor") {
      router.replace("/vendedor");
    }
  }, [allow, pathname, ready, router, session]);

  const permitted =
    session !== null &&
    (allow === "qualquer" ||
      (allow === "vendedor" && session.roleCode === "vendedor") ||
      (allow === "fabrica" && session.roleCode !== "vendedor"));
  const waiting = !ready || !permitted;

  return (
    <>
      {waiting ? <p className="p-6 text-sm text-muted-foreground">Abrindo a sessão...</p> : null}
      <div hidden={waiting}>{children}</div>
    </>
  );
}
