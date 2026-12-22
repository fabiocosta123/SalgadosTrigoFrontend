"use client";

import type { ReactNode } from "react";
import { FactoryShell } from "@/components/factory/shell";
import { RequireSession } from "@/lib/session";

export default function FactoryLayout({ children }: { children: ReactNode }) {
  return (
    <RequireSession allow="fabrica">
      <FactoryShell>{children}</FactoryShell>
    </RequireSession>
  );
}
