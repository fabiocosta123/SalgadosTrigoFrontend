import type { ButtonHTMLAttributes, ReactNode } from "react";

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-border bg-card p-4 ${className}`}>{children}</section>;
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      {children}
    </label>
  );
}

export const inputClass = "h-11 rounded-[10px] border border-input bg-card px-3";

export function PrimaryButton({
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="h-11 rounded-[10px] bg-primary px-4 font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)] disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function Message({ text }: { text: string }) {
  if (!text) {
    return null;
  }
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "pago" || status === "confirmado"
      ? "bg-success-bg text-success"
      : status === "vencido" || status === "cancelado"
        ? "bg-danger-bg text-danger"
        : status === "rascunho" || status === "aberto"
          ? "bg-warning-bg text-warning"
          : "bg-muted text-muted-foreground";

  return <span className={`rounded-full px-2 py-0.5 text-xs ${tone}`}>{status}</span>;
}
