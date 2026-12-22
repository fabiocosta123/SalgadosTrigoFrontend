"use client";

import { FormEvent, useState } from "react";
import { apiSend, ApiError } from "@/lib/api";
import { money } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton, StatusPill } from "@/components/factory/ui";

type Order = {
  id: number;
  status: string;
  paymentMethod: string;
  totalAmount: number;
  items: { productId: number; quantity: number; unitPrice: number }[];
};

export default function PedidosPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("Informe o número do pedido para confirmar ou cancelar.");

  async function confirm(event: FormEvent) {
    event.preventDefault();
    try {
      const saved = await apiSend<Order>(`/api/orders/${orderId}/confirm`, "POST");
      setOrder(saved);
      setMessage("Pedido confirmado. O saldo pronto foi baixado.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível confirmar o pedido.");
    }
  }

  async function cancel() {
    try {
      const saved = await apiSend<Order>(`/api/orders/${orderId}/cancel`, "POST");
      setOrder(saved);
      setMessage("Pedido cancelado. O saldo voltou.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível cancelar o pedido.");
    }
  }

  return (
    <>
      <PageHeader title="Pedidos" subtitle="Confirmar baixa o salgado pronto. Cancelar devolve o saldo." />
      <Card className="max-w-xl">
        <form onSubmit={(event) => void confirm(event)} className="flex flex-col gap-3">
          <Field label="Número do pedido">
            <input className={inputClass} value={orderId} onChange={(event) => setOrderId(event.target.value)} required />
          </Field>
          <div className="flex gap-2">
            <PrimaryButton type="submit">Confirmar</PrimaryButton>
            <button type="button" onClick={() => void cancel()} className="h-11 rounded-[10px] border border-border px-4">Cancelar</button>
          </div>
          <Message text={message} />
        </form>
        {order ? (
          <div className="mt-4 border-t border-border pt-4">
            <p className="flex items-center gap-2 font-medium">Pedido {order.id} <StatusPill status={order.status} /></p>
            <p className="text-sm text-muted-foreground">{order.paymentMethod} · {money(order.totalAmount)}</p>
          </div>
        ) : null}
      </Card>
    </>
  );
}
