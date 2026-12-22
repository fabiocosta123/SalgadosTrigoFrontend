"use client";

import { useEffect, useState } from "react";
import { apiGet, ApiError } from "@/lib/api";
import { amount, money, monthStart, today } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader } from "@/components/factory/ui";

export default function RelatoriosPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState<{ revenue: number; orderCount: number; averageTicket: number } | null>(null);
  const [margin, setMargin] = useState<{ margin: number; averageMargin: number } | null>(null);
  const [sellers, setSellers] = useState<{ sellerName: string; paymentMethod: string; totalAmount: number }[]>([]);
  const [suppliers, setSuppliers] = useState<{ supplierName: string; totalAmount: number }[]>([]);
  const [losses, setLosses] = useState<{ productionOrderId: number; expectedLossPercent: number; actualLossQuantity: number | null }[]>([]);
  const [topCustomers, setTopCustomers] = useState<{ name: string; orderCount: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; quantity: number }[]>([]);

  useEffect(() => {
    setFrom(monthStart());
    setTo(today());
  }, []);

  useEffect(() => {
    if (!from || !to) {
      return;
    }
    const period = `from=${from}&to=${to}`;
    Promise.all([
      apiGet<{ revenue: number; orderCount: number; averageTicket: number }>(`/api/reports/sales-summary?${period}`),
      apiGet<{ margin: number; averageMargin: number }>(`/api/reports/margin?${period}`),
      apiGet<{ sellerName: string; paymentMethod: string; totalAmount: number }[]>(`/api/reports/seller-sales?${period}`),
      apiGet<{ supplierName: string; totalAmount: number }[]>(`/api/reports/supplier-cost?${period}`),
      apiGet<{ productionOrderId: number; expectedLossPercent: number; actualLossQuantity: number | null }[]>(`/api/reports/loss?${period}`),
      apiGet<{ name: string; orderCount: number }[]>("/api/reports/top-customers"),
      apiGet<{ name: string; quantity: number }[]>("/api/reports/top-products"),
    ])
      .then(([summaryRow, marginRow, sellerRows, supplierRows, lossRows, customerRows, productRows]) => {
        setSummary(summaryRow);
        setMargin(marginRow);
        setSellers(sellerRows);
        setSuppliers(supplierRows);
        setLosses(lossRows);
        setTopCustomers(customerRows);
        setTopProducts(productRows);
        setMessage("");
      })
      .catch((error: unknown) => setMessage(error instanceof ApiError ? error.message : "Não foi possível abrir os relatórios."));
  }, [from, to]);

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Só pedido confirmado entra na venda" />
      <div className="mb-4 flex flex-wrap gap-3">
        <Field label="De"><input className={inputClass} type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></Field>
        <Field label="Até"><input className={inputClass} type="date" value={to} onChange={(event) => setTo(event.target.value)} /></Field>
      </div>
      <Message text={message} />
      <div className="grid gap-4 md:grid-cols-3">
        <Card><p className="text-sm text-muted-foreground">Faturamento</p><p className="text-2xl font-semibold">{summary ? money(summary.revenue) : "—"}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Ticket médio</p><p className="text-2xl font-semibold">{summary ? money(summary.averageTicket) : "—"}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Margem</p><p className="text-2xl font-semibold">{margin ? money(margin.margin) : "—"}</p></Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Venda por vendedor</h2>
          {sellers.map((row) => <p key={`${row.sellerName}-${row.paymentMethod}`} className="flex justify-between text-sm"><span>{row.sellerName} · {row.paymentMethod}</span><span>{money(row.totalAmount)}</span></p>)}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Custo por fornecedor</h2>
          {suppliers.map((row) => <p key={row.supplierName} className="flex justify-between text-sm"><span>{row.supplierName}</span><span>{money(row.totalAmount)}</span></p>)}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Perda prevista e real</h2>
          {losses.map((row) => <p key={row.productionOrderId} className="flex justify-between text-sm"><span>Ordem {row.productionOrderId} · prevista {amount(row.expectedLossPercent)}%</span><span>{row.actualLossQuantity === null ? "—" : amount(row.actualLossQuantity)}</span></p>)}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Quem mais compra e o que mais vende</h2>
          {topCustomers.map((row) => <p key={row.name} className="text-sm">{row.name} · {row.orderCount} pedidos</p>)}
          {topProducts.map((row) => <p key={row.name} className="text-sm">{row.name} · {amount(row.quantity)}</p>)}
        </Card>
      </div>
    </>
  );
}
