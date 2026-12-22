"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { amount, today } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Supplier = { id: number; name: string };
type Product = { id: number; name: string; kind: string };
type Suggestion = { productId: number; name: string; stockQuantity: number; neededForProduction: number; suggestedQuantity: number };

export default function ComprasPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDate(today());
  }, []);

  useEffect(() => {
    if (!date) {
      return;
    }
    Promise.all([
      apiGet<Supplier[]>("/api/suppliers"),
      apiGet<Product[]>("/api/products"),
      apiGet<Suggestion[]>(`/api/purchase-suggestions?date=${date}`),
    ])
      .then(([supplierRows, productRows, suggestionRows]) => {
        setSuppliers(supplierRows);
        setProducts(productRows.filter((item) => item.kind === "materia_prima"));
        setSuggestions(suggestionRows);
      })
      .catch((error: unknown) => setMessage(error instanceof ApiError ? error.message : "Não foi possível abrir as compras."));
  }, [date]);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend("/api/purchase-entries", "POST", {
        supplierId: Number(supplierId),
        entryDate: date,
        items: [{ productId: Number(productId), quantity: Number(quantity), unitCost: Number(unitCost) }],
      });
      setMessage("Compra lançada e estoque atualizado.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível lançar a compra.");
    }
  }

  return (
    <>
      <PageHeader title="Compras" subtitle="Entrada de matéria-prima e sugestão do dia" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Data"><input className={inputClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
            <Field label="Fornecedor">
              <select className={inputClass} value={supplierId} onChange={(event) => setSupplierId(event.target.value)} required>
                <option value="">Escolha</option>
                {suppliers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Matéria-prima">
              <select className={inputClass} value={productId} onChange={(event) => setProductId(event.target.value)} required>
                <option value="">Escolha</option>
                {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Quantidade"><input className={inputClass} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Field>
            <Field label="Custo unitário"><input className={inputClass} value={unitCost} onChange={(event) => setUnitCost(event.target.value)} /></Field>
            <PrimaryButton type="submit">Lançar compra</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Sugestão de compra</h2>
          <p className="mb-3 text-sm text-muted-foreground">A sugestão não grava a compra.</p>
          <ul className="flex flex-col gap-2">
            {suggestions.map((item) => (
              <li key={item.productId} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>sugerido {amount(item.suggestedQuantity)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
