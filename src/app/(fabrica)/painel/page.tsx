"use client";

import { useEffect, useState } from "react";
import { apiGet, ApiError } from "@/lib/api";
import { amount, money, today } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, StatusPill } from "@/components/factory/ui";

type Board = {
  date: string;
  salesAmount: number;
  salesCount: number;
  openOrderCount: number;
  production: { products: { productId: number; name: string; orderedQuantity: number; readyQuantity: number; toProduceQuantity: number }[] };
  lowStock: { productId: number; name: string; quantity: number; minimumQuantity: number }[];
  dueSoon: { id: number; customerName: string; amount: number; dueDate: string; status: string }[];
  overdue: { id: number; customerName: string; amount: number; dueDate: string; status: string }[];
};

export default function PainelPage() {
  const [date, setDate] = useState("");
  const [board, setBoard] = useState<Board | null>(null);
  const [message, setMessage] = useState("Consultando o dia...");

  useEffect(() => {
    setDate(today());
  }, []);

  useEffect(() => {
    if (!date) {
      return;
    }
    setMessage("Consultando o dia...");
    apiGet<Board>(`/api/daily-board?date=${date}`)
      .then((data) => {
        setBoard(data);
        setMessage("");
      })
      .catch((error: unknown) => {
        setBoard(null);
        setMessage(error instanceof ApiError ? error.message : "Não foi possível abrir o painel.");
      });
  }, [date]);

  return (
    <>
      <PageHeader title="Painel do dia" subtitle="Vendas, produção, estoque baixo e boletos" />
      <Field label="Data">
        <input className={`${inputClass} mb-4 max-w-xs`} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </Field>
      <Message text={message} />
      {board ? (
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-3">
            <Card>
              <p className="text-sm text-muted-foreground">Vendas confirmadas</p>
              <p className="text-2xl font-semibold">{money(board.salesAmount)}</p>
              <p className="text-sm text-muted-foreground">{board.salesCount} pedidos</p>
            </Card>
            <Card>
              <p className="text-sm text-muted-foreground">Pedidos em aberto</p>
              <p className="text-2xl font-semibold">{board.openOrderCount}</p>
            </Card>
            <Card>
              <p className="text-sm text-muted-foreground">Itens abaixo do mínimo</p>
              <p className="text-2xl font-semibold">{board.lowStock.length}</p>
            </Card>
          </div>
          <Card>
            <h2 className="mb-3 font-semibold">Produção de hoje</h2>
            {board.production.products.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum pedido para produzir nesta data.</p> : null}
            <ul className="flex flex-col gap-2">
              {board.production.products.map((item) => (
                <li key={item.productId} className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span>pedir {amount(item.orderedQuantity)} · produzir {amount(item.toProduceQuantity)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Estoque baixo</h2>
            <ul className="flex flex-col gap-2">
              {board.lowStock.map((item) => (
                <li key={item.productId} className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span>{amount(item.quantity)} / mínimo {amount(item.minimumQuantity)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="mb-3 font-semibold">A vencer em 7 dias</h2>
              {board.dueSoon.map((item) => (
                <p key={item.id} className="flex justify-between text-sm">
                  <span>{item.customerName}</span>
                  <span>{money(item.amount)}</span>
                </p>
              ))}
            </Card>
            <Card>
              <h2 className="mb-3 font-semibold">Vencidos</h2>
              {board.overdue.map((item) => (
                <p key={item.id} className="flex items-center justify-between text-sm">
                  <span>{item.customerName}</span>
                  <StatusPill status={item.status} />
                </p>
              ))}
            </Card>
          </div>
        </div>
      ) : null}
    </>
  );
}
