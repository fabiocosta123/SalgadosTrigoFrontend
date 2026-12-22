"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { amount } from "@/lib/format";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Product = { id: number; name: string; kind: string };
type Recipe = { id: number; finishedProductId: number; yieldQuantity: number; items: { rawMaterialId: number; quantity: number }[] };

export default function FichasPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [finishedProductId, setFinishedProductId] = useState("");
  const [rawMaterialId, setRawMaterialId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [yieldQuantity, setYieldQuantity] = useState("20");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [productRows, recipeRows] = await Promise.all([
        apiGet<Product[]>("/api/products"),
        apiGet<Recipe[]>("/api/recipes"),
      ]);
      setProducts(productRows);
      setRecipes(recipeRows);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar as fichas.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend("/api/recipes", "POST", {
        finishedProductId: Number(finishedProductId),
        yieldQuantity: Number(yieldQuantity),
        items: [{ rawMaterialId: Number(rawMaterialId), quantity: Number(quantity) }],
      });
      setMessage("Ficha gravada.");
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível gravar a ficha.");
    }
  }

  const finished = products.filter((item) => item.kind === "produto_acabado");
  const raw = products.filter((item) => item.kind === "materia_prima");

  return (
    <>
      <PageHeader title="Fichas técnicas" subtitle="O que cada salgado consome" />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Salgado">
              <select className={inputClass} value={finishedProductId} onChange={(event) => setFinishedProductId(event.target.value)} required>
                <option value="">Escolha</option>
                {finished.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Rendimento"><input className={inputClass} value={yieldQuantity} onChange={(event) => setYieldQuantity(event.target.value)} /></Field>
            <Field label="Matéria-prima">
              <select className={inputClass} value={rawMaterialId} onChange={(event) => setRawMaterialId(event.target.value)} required>
                <option value="">Escolha</option>
                {raw.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Quantidade"><input className={inputClass} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Field>
            <PrimaryButton type="submit">Gravar ficha</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
        <Card>
          <ul className="flex flex-col gap-3">
            {recipes.map((recipe) => (
              <li key={recipe.id} className="border-b border-border pb-3 last:border-0">
                <p className="font-medium">{products.find((item) => item.id === recipe.finishedProductId)?.name ?? `Produto ${recipe.finishedProductId}`}</p>
                <p className="text-sm text-muted-foreground">Rende {amount(recipe.yieldQuantity)}</p>
                {recipe.items.map((item) => (
                  <p key={item.rawMaterialId} className="text-sm">{products.find((product) => product.id === item.rawMaterialId)?.name ?? item.rawMaterialId}: {amount(item.quantity)}</p>
                ))}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
