"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiGet, apiSend, ApiError } from "@/lib/api";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";

type Customer = {
  id: number;
  name: string;
  phone: string | null;
  segment: string;
  city: string | null;
  isProspect: boolean;
  isActive: boolean;
};

export default function ClientesPage() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [segment, setSegment] = useState("varejo");
  const [city, setCity] = useState("");

  async function load() {
    try {
      setRows(await apiGet<Customer[]>("/api/customers"));
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível listar os clientes.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage("Gravando...");
    try {
      await apiSend("/api/customers", "POST", { name, phone, segment, city, isActive: true, isProspect: false });
      setName("");
      setPhone("");
      setCity("");
      setMessage("Cliente cadastrado.");
      await load();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível cadastrar o cliente.");
    }
  }

  return (
    <>
      <PageHeader title="Clientes" subtitle="Atacado, varejo e prospecção" />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Nome"><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required /></Field>
            <Field label="Telefone"><input className={inputClass} value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
            <Field label="Cidade"><input className={inputClass} value={city} onChange={(event) => setCity(event.target.value)} /></Field>
            <Field label="Segmento">
              <select className={inputClass} value={segment} onChange={(event) => setSegment(event.target.value)}>
                <option value="varejo">Varejo</option>
                <option value="atacado">Atacado</option>
              </select>
            </Field>
            <PrimaryButton type="submit">Cadastrar cliente</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
        <Card>
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                <div>
                  <p className="font-medium">{row.name}</p>
                  <p className="text-sm text-muted-foreground">{row.segment} · {row.city || "sem cidade"} · {row.phone || "sem telefone"}</p>
                </div>
                <span className="text-xs text-muted-foreground">{row.isProspect ? "Prospecção" : row.isActive ? "Ativo" : "Inativo"}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
