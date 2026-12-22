"use client";

import { useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { money, today } from "@/lib/format";
import { Card, Message, PageHeader, StatusPill } from "@/components/factory/ui";

type Receivable = {
  id: number;
  customerName: string;
  amount: number;
  dueDate: string;
  daysApplied: number;
  status: string;
};

export default function BoletosPage() {
  const [rows, setRows] = useState<Receivable[]>([]);
  const [message, setMessage] = useState("");
  const [consultedOn, setConsultedOn] = useState("");

  async function load() {
    try {
      setRows(await apiGet<Receivable[]>("/api/receivables"));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar os boletos.");
    }
  }

  useEffect(() => {
    setConsultedOn(today());
    void load();
  }, []);

  async function pay(row: Receivable) {
    try {
      await apiSend(`/api/receivables/${row.id}/payment`, "POST", {
        paidAt: new Date().toISOString(),
        paidAmount: row.amount,
      });
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível registrar o pagamento.");
    }
  }

  return (
    <>
      <PageHeader title="Boletos" subtitle="Vencido aparece quando a data passou e o boleto segue aberto" />
      <Message text={message} />
      <Card>
        <ul className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-2 border-b border-border pb-3 last:border-0 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{row.customerName}</p>
                <p className="text-sm text-muted-foreground">{money(row.amount)} · {row.daysApplied} dias · vence {row.dueDate}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={row.status} />
                {row.status !== "pago" && row.status !== "cancelado" ? (
                  <button type="button" onClick={() => void pay(row)} className="text-sm font-medium text-primary">Registrar pagamento</button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <a className="mt-4 inline-block text-sm text-primary" href="/api/receivables/export">Exportar recorte</a>
        <p className="mt-2 text-xs text-muted-foreground">Consulta de {consultedOn}</p>
      </Card>
    </>
  );
}
