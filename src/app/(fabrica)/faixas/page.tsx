"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { money } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";
import { useSession } from "@/lib/session";

type Rule = { id: number; minAmount: number; maxAmount: number | null; days: number; isActive: boolean; sortOrder: number };

export default function FaixasPage() {
  const { session } = useSession();
  const [rows, setRows] = useState<Rule[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      setRows(await apiGet<Rule[]>("/api/payment-term-rules"));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar as faixas.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>, rule: Rule) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      await apiSend(`/api/payment-term-rules/${rule.id}`, "PUT", {
        minAmount: Number(data.get("minAmount")),
        maxAmount: data.get("maxAmount") ? Number(data.get("maxAmount")) : null,
        days: Number(data.get("days")),
        isActive: rule.isActive,
        sortOrder: rule.sortOrder,
      });
      setMessage("Faixa atualizada. Boleto já gravado não muda de vencimento.");
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível alterar a faixa.");
    }
  }

  if (session?.roleCode !== "administrador") {
    return <p className="text-sm text-muted-foreground">Só o administrador altera as faixas.</p>;
  }

  return (
    <>
      <PageHeader title="Faixas do boleto" subtitle="O vencimento sai do valor. A emissão bancária fica de fora." />
      <Message text={message} />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((rule) => (
          <Card key={rule.id}>
            <form onSubmit={(event) => void save(event, rule)} className="flex flex-col gap-3">
              <p className="font-medium">Faixa {rule.sortOrder}</p>
              <Field label="De"><input className={inputClass} name="minAmount" defaultValue={rule.minAmount} /></Field>
              <Field label="Até"><input className={inputClass} name="maxAmount" defaultValue={rule.maxAmount ?? ""} /></Field>
              <Field label="Dias"><input className={inputClass} name="days" defaultValue={rule.days} /></Field>
              <p className="text-sm text-muted-foreground">{money(rule.minAmount)} até {rule.maxAmount === null ? "acima" : money(rule.maxAmount)}</p>
              <PrimaryButton type="submit">Salvar faixa</PrimaryButton>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
