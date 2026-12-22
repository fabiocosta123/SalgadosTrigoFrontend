export function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function amount(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(value);
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function monthStart() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

export function labelRole(role: string) {
  const names: Record<string, string> = {
    administrador: "Administrador",
    gerente: "Gerente",
    funcionario: "Funcionário",
    vendedor: "Vendedor",
    financeiro: "Financeiro",
  };
  return names[role] ?? role;
}

export function labelStatus(status: string) {
  const names: Record<string, string> = {
    rascunho: "Rascunho",
    confirmado: "Confirmado",
    cancelado: "Cancelado",
    aberto: "Aberto",
    pago: "Pago",
    vencido: "Vencido",
  };
  return names[status] ?? status;
}
