"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { amount, money } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Product = { id: number; name: string; kind: string; unit: string };
type Alert = { productId: number; name: string; quantity: number; minimumQuantity: number };
type Finished = { productId: number; name: string; quantity: number; lastProductionCost: number | null };
type Balance = { productId: number; quantity: number; averageCost: number | null };

export default function EstoquePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [finished, setFinished] = useState<Finished[]>([]);
  const [productId, setProductId] = useState("");
  const [balance, setBalance] = useState<Balance | null>(null);
  const [direction, setDirection] = useState("entrada");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [productRows, alertRows, finishedRows] = await Promise.all([
        apiGet<Product[]>("/api/products"),
        apiGet<Alert[]>("/api/stock-alerts"),
        apiGet<Finished[]>("/api/factory-finished-stock"),
      ]);
      setProducts(productRows);
      setAlerts(alertRows);
      setFinished(finishedRows);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível abrir o estoque.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function consult() {
    if (!productId) return;
    try {
      setBalance(await apiGet<Balance>(`/api/stock-balances/${productId}`));
    } catch (error) {
      setBalance(null);
      setMessage(error instanceof ApiError ? error.message : "Não foi possível consultar o saldo.");
    }
  }

  async function adjust(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend("/api/stock-adjustments", "POST", {
        productId: Number(productId),
        direction,
        quantity: Number(quantity),
        unitCost: unitCost ? Number(unitCost) : null,
      });
      setMessage("Ajuste gravado.");
      await consult();
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível ajustar o estoque.");
    }
  }

  return (
    <>
      <PageHeader title="Estoque" subtitle="Saldo, mínimo, custo médio e produto pronto" />
      <Message text={message} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Consulta e ajuste</h2>
          <form onSubmit={(event) => void adjust(event)} className="flex flex-col gap-3">
            <Field label="Produto">
              <select className={inputClass} value={productId} onChange={(event) => setProductId(event.target.value)}>
                <option value="">Escolha</option>
                {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <button type="button" onClick={() => void consult()} className="h-11 rounded-[10px] border border-border">Consultar saldo</button>
            {balance ? <p className="text-sm">Saldo {amount(balance.quantity)} · custo médio {balance.averageCost === null ? "—" : money(balance.averageCost)}</p> : null}
            <Field label="Direção">
              <select className={inputClass} value={direction} onChange={(event) => setDirection(event.target.value)}>
                <option value="entrada">Entrada</option>
                <option value="saida">Saída</option>
              </select>
            </Field>
            <Field label="Quantidade"><input className={inputClass} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Field>
            <Field label="Custo da entrada"><input className={inputClass} value={unitCost} onChange={(event) => setUnitCost(event.target.value)} /></Field>
            <PrimaryButton type="submit">Ajustar estoque</PrimaryButton>
          </form>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="mb-3 font-semibold">Abaixo do mínimo</h2>
            {alerts.map((item) => (
              <p key={item.productId} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{amount(item.quantity)} / {amount(item.minimumQuantity)}</span>
              </p>
            ))}
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Salgado pronto</h2>
            {finished.map((item) => (
              <p key={item.productId} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{amount(item.quantity)} · {item.lastProductionCost === null ? "sem custo" : money(item.lastProductionCost)}</span>
              </p>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
