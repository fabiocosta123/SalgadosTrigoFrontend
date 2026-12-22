"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { amount, money } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Product = {
  id: number;
  name: string;
  kind: string;
  unit: string;
  currentSalePrice: number | null;
  minimumQuantity: number | null;
};

export default function ProdutosPage() {
  const [rows, setRows] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState("produto_acabado");
  const [unit, setUnit] = useState("un");
  const [price, setPrice] = useState("");
  const [minimum, setMinimum] = useState("");

  async function load() {
    try {
      setRows(await apiGet<Product[]>("/api/products"));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar os produtos.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend("/api/products", "POST", {
        name,
        kind,
        unit,
        currentSalePrice: price ? Number(price) : null,
        minimumQuantity: minimum ? Number(minimum) : null,
        isActive: true,
      });
      setName("");
      setPrice("");
      setMinimum("");
      setMessage("Produto cadastrado.");
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível cadastrar o produto.");
    }
  }

  async function saveMinimum(id: number, value: string) {
    try {
      await apiSend(`/api/products/${id}/minimum`, "PUT", { minimumQuantity: value ? Number(value) : null });
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível gravar o mínimo.");
    }
  }

  return (
    <>
      <PageHeader title="Produtos" subtitle="Matéria-prima e salgado pronto" />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Nome"><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required /></Field>
            <Field label="Tipo">
              <select className={inputClass} value={kind} onChange={(event) => setKind(event.target.value)}>
                <option value="produto_acabado">Produto acabado</option>
                <option value="materia_prima">Matéria-prima</option>
              </select>
            </Field>
            <Field label="Unidade">
              <select className={inputClass} value={unit} onChange={(event) => setUnit(event.target.value)}>
                <option value="un">un</option>
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="l">l</option>
              </select>
            </Field>
            <Field label="Preço de venda"><input className={inputClass} value={price} onChange={(event) => setPrice(event.target.value)} /></Field>
            <Field label="Estoque mínimo"><input className={inputClass} value={minimum} onChange={(event) => setMinimum(event.target.value)} /></Field>
            <PrimaryButton type="submit">Cadastrar produto</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
        <Card>
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-col gap-2 border-b border-border pb-3 last:border-0 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-medium">{row.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {row.kind === "materia_prima" ? "Matéria-prima" : "Acabado"} · {row.unit}
                    {row.currentSalePrice !== null ? ` · ${money(row.currentSalePrice)}` : ""}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  Mínimo
                  <input
                    className={`${inputClass} w-24`}
                    defaultValue={row.minimumQuantity ?? ""}
                    onBlur={(event) => void saveMinimum(row.id, event.target.value)}
                  />
                  {row.minimumQuantity !== null ? amount(row.minimumQuantity) : ""}
                </label>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
