"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Supplier = { id: number; name: string; phone: string | null; city: string | null; isActive: boolean };

export default function FornecedoresPage() {
  const [rows, setRows] = useState<Supplier[]>([]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  async function load() {
    try {
      setRows(await apiGet<Supplier[]>("/api/suppliers"));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar os fornecedores.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend("/api/suppliers", "POST", { name, phone, city, isActive: true });
      setName("");
      setPhone("");
      setCity("");
      setMessage("Fornecedor cadastrado.");
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível cadastrar o fornecedor.");
    }
  }

  return (
    <>
      <PageHeader title="Fornecedores" subtitle="Quem vende a matéria-prima" />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Nome"><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required /></Field>
            <Field label="Telefone"><input className={inputClass} value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
            <Field label="Cidade"><input className={inputClass} value={city} onChange={(event) => setCity(event.target.value)} /></Field>
            <PrimaryButton type="submit">Cadastrar fornecedor</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
        <Card>
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li key={row.id} className="border-b border-border pb-3 last:border-0">
                <p className="font-medium">{row.name}</p>
                <p className="text-sm text-muted-foreground">{row.city || "sem cidade"} · {row.phone || "sem telefone"}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
