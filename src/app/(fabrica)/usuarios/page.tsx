"use client";

import { FormEvent, useState } from "react";
import { apiSend, ApiError } from "@/lib/api";
import { Card, Field, inputClass, Message, PageHeader, PrimaryButton } from "@/components/factory/ui";
import { useSession } from "@/lib/session";

export default function UsuariosPage() {
  const { session } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("4");
  const [password, setPassword] = useState("");
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");

  if (session?.roleCode !== "administrador") {
    return <p className="text-sm text-muted-foreground">Só o administrador cadastra a equipe.</p>;
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      const created = await apiSend<{ id: number; name: string }>("/api/users", "POST", {
        name,
        email,
        roleId: Number(roleId),
        password,
      });
      setMessage(`Usuário ${created.name} cadastrado com o número ${created.id}.`);
      setPassword("");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível cadastrar o usuário.");
    }
  }

  async function deactivate(event: FormEvent) {
    event.preventDefault();
    try {
      await apiSend(`/api/users/${userId}/deactivate`, "POST");
      setMessage("Usuário desativado. Ele não entra mais.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Não foi possível desativar o usuário.");
    }
  }

  return (
    <>
      <PageHeader title="Equipe" subtitle="A senha fica em hash. Data de nascimento não entra." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
            <Field label="Nome"><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required /></Field>
            <Field label="E-mail"><input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></Field>
            <Field label="Papel">
              <select className={inputClass} value={roleId} onChange={(event) => setRoleId(event.target.value)}>
                <option value="1">Administrador</option>
                <option value="2">Gerente</option>
                <option value="3">Funcionário</option>
                <option value="4">Vendedor</option>
                <option value="5">Financeiro</option>
              </select>
            </Field>
            <Field label="Senha"><input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></Field>
            <PrimaryButton type="submit">Cadastrar usuário</PrimaryButton>
          </form>
        </Card>
        <Card>
          <form onSubmit={(event) => void deactivate(event)} className="flex flex-col gap-3">
            <Field label="Número do usuário"><input className={inputClass} value={userId} onChange={(event) => setUserId(event.target.value)} required /></Field>
            <PrimaryButton type="submit">Desativar usuário</PrimaryButton>
            <Message text={message} />
          </form>
        </Card>
      </div>
    </>
  );
}
