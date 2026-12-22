"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeFor, useSession } from "@/lib/session";

export default function Home() {
  const { session, ready } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!ready) {
      return;
    }
    router.replace(session ? homeFor(session.roleCode) : "/login");
  }, [ready, router, session]);

  return <p className="p-6 text-sm text-muted-foreground">Abrindo o Salgados Trigo...</p>;
}
