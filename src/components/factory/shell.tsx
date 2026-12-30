"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  ClipboardList,
  Factory,
  FileBarChart,
  Landmark,
  LayoutDashboard,
  Package,
  Receipt,
  ShoppingCart,
  Users,
  Warehouse,
} from "lucide-react";
import { labelRole } from "@/lib/format";
import { useSession } from "@/lib/session";

const links = [
  { href: "/painel", label: "Painel", icon: LayoutDashboard },
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/producao", label: "Produção", icon: Factory },
  { href: "/estoque", label: "Estoque", icon: Warehouse },
  { href: "/compras", label: "Compras", icon: ShoppingCart },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/fornecedores", label: "Fornecedores", icon: Boxes },
  { href: "/produtos", label: "Produtos", icon: Package },
  { href: "/fichas", label: "Fichas técnicas", icon: Receipt },
  { href: "/boletos", label: "Boletos", icon: Landmark },
  { href: "/relatorios", label: "Relatórios", icon: FileBarChart },
  { href: "/usuarios", label: "Equipe", icon: Users, admin: true },
  { href: "/faixas", label: "Faixas do boleto", icon: Landmark, admin: true },
];

export function FactoryShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useSession();

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col bg-[linear-gradient(180deg,#2F1C10,#24150C)] px-4 py-6 text-[#E6D3BF] md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <img src="/salgadostrigo-logo/icon-192x192.png" alt="" className="size-10 rounded-xl" />
          <div>
            <p className="font-semibold text-white">Salgados Trigo</p>
            <p className="text-xs text-[#C9AD92]">Gestão da fábrica</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {links
            .filter((link) => !link.admin || session?.roleCode === "administrador")
            .map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "flex items-center gap-2 rounded-[10px] bg-primary px-3 py-2 text-sm text-white" : "flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm hover:bg-white/5"}
                >
                  <Icon className="size-4" />
                  {link.label}
                </Link>
              );
            })}
        </nav>
        <button
          type="button"
          onClick={() => {
            void logout().then(() => router.replace("/login"));
          }}
          className="mt-4 rounded-[10px] px-3 py-2 text-left text-sm hover:bg-white/5"
        >
          Sair
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 md:px-8">
          <div>
            <p className="font-medium">{session?.name}</p>
            <p className="text-sm text-muted-foreground">{session ? labelRole(session.roleCode) : ""}</p>
          </div>
          <button
            type="button"
            className="text-sm text-primary md:hidden"
            onClick={() => {
              void logout().then(() => router.replace("/login"));
            }}
          >
            Sair
          </button>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-border bg-card px-4 py-2 md:hidden">
          {links
            .filter((link) => !link.admin || session?.roleCode === "administrador")
            .map((link) => (
              <Link key={link.href} href={link.href} className={pathname === link.href ? "whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs text-white" : "whitespace-nowrap rounded-full border border-border px-3 py-1 text-xs"}>
                {link.label}
              </Link>
            ))}
        </nav>
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
