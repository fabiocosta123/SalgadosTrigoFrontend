"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { amount, today } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Product = { id: number; name: string; kind: string };
type Day = { products: { productId: number; name: string; orderedQuantity: number; readyQuantity: number; toProduceQuantity: number }[] };
type Forecast = { quantity: number; expectedLossPercent: number };

export default function ProducaoPage() {
  const [date, setDate] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [day, setDay] = useState<Day | null>(null);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("20");
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [orderId, setOrderId] = useState("");
  const [actualLoss, setActualLoss] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDate(today());
  }, []);

  useEffect(() => {
    if (!date) {
      return;
    }
    Promise.all([
      apiGet<Product[]>("/api/products"),
      apiGet<Day>(`/api/production-days?date=${date}`),
    ])
      .then(([productRows, dayRow]) => {
        setProducts(productRows.filter((item) => item.kind === "produto_acabado"));
        setDay(dayRow);
      })
      .catch((error: unknown) => setMessage(error instanceof ApiError ? error.message : "Não foi possível abrir a produção."));
  }, [date]);

  async function preview() {
    if (!productId) return;
    try {
      setForecast(await apiGet<Forecast>(`/api/production-forecasts/${productId}?quantity=${quantity}`));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível prever a produção.");
    }
  }

  async function produce(event: FormEvent) {
    event.preventDefault();
    try {
      const created = await apiSend<{ id: number }>("/api/production-orders", "POST", {
        finishedProductId: Number(productId),
        quantity: Number(quantity),
      });
      setOrderId(String(created.id));
      setMessage(`Ordem ${created.id} registrada.`);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível registrar a produção.");
    }
  }

  async function saveLoss(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend(`/api/production-orders/${orderId}/actual-loss`, "PUT", { actualLossQuantity: Number(actualLoss) });
      setMessage("Perda real gravada.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível gravar a perda real.");
    }
  }

  return (
    <>
      <PageHeader title="Produção" subtitle="O dia lê os pedidos. A ordem baixa a ficha." />
      <Field label="Data">
        <input className={`${inputClass} mb-4 max-w-xs`} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </Field>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Produzir</h2>
          <form onSubmit={(event) => void produce(event)} className="flex flex-col gap-3">
            <Field label="Salgado">
              <select className={inputClass} value={productId} onChange={(event) => setProductId(event.target.value)} required>
                <option value="">Escolha</option>
                {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Quantidade"><input className={inputClass} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Field>
            <button type="button" onClick={() => void preview()} className="h-11 rounded-[10px] border border-border">Ver previsão</button>
            {forecast ? <p className="text-sm">Ainda cabem {amount(forecast.quantity)} com perda prevista de {amount(forecast.expectedLossPercent)}%.</p> : null}
            <PrimaryButton type="submit">Registrar produção</PrimaryButton>
          </form>
          <form onSubmit={(event) => void saveLoss(event)} className="mt-4 flex flex-col gap-3">
            <Field label="Ordem"><input className={inputClass} value={orderId} onChange={(event) => setOrderId(event.target.value)} /></Field>
            <Field label="Perda real"><input className={inputClass} value={actualLoss} onChange={(event) => setActualLoss(event.target.value)} /></Field>
            <PrimaryButton type="submit">Gravar perda real</PrimaryButton>
          </form>
          <Message text={message} />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Pedidos desta data</h2>
          {day?.products.map((item) => (
            <p key={item.productId} className="flex justify-between text-sm">
              <span>{item.name}</span>
              <span>pedir {amount(item.orderedQuantity)} · produzir {amount(item.toProduceQuantity)}</span>
            </p>
          ))}
        </Card>
      </div>
    </>
  );
}
