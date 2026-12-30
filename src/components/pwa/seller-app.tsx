"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, ChevronRight, ClipboardList, Home as HomeIcon, Package, Plus, RefreshCw, Users } from "lucide-react";
import { today } from "@/lib/format";
import { useSession } from "@/lib/session";

type FinishedStock = {
  productId: number;
  name: string;
  unit: string;
  category: string | null;
  currentSalePrice: number | null;
  quantity: number;
};

type Tab = "inicio" | "pedidos" | "estoque" | "clientes";

type CustomerChip = { id: number; name: string; segment: string };

type SellerOrder = {
  id: number;
  status: string;
  paymentMethod: string;
  totalAmount: number;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
};

const waitingMessage = "O saldo aparece depois de uma consulta nova.";

function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function amount(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(value);
}

export function SellerApp() {
  const { session, logout } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("inicio");
  const [stock, setStock] = useState<FinishedStock[] | null>(null);
  const [stockMessage, setStockMessage] = useState(waitingMessage);
  const [installOpen, setInstallOpen] = useState(true);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [customer, setCustomer] = useState<CustomerChip | null>(null);
  const [customers, setCustomers] = useState<CustomerChip[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("dinheiro");
  const [orderMessage, setOrderMessage] = useState("");

  async function loadStock() {
    setStock(null);
    setStockMessage("Consultando o saldo...");
    try {
      const response = await fetch("/api/finished-stock", { cache: "no-store" });
      if (!response.ok) {
        setStockMessage(waitingMessage);
        return;
      }
      setStock((await response.json()) as FinishedStock[]);
      setStockMessage("");
    } catch {
      setStockMessage(waitingMessage);
    }
  }

  async function loadOrders() {
    try {
      const response = await fetch(`/api/orders/mine?date=${today()}`, { credentials: "include", cache: "no-store" });
      if (response.ok) {
        setOrders((await response.json()) as SellerOrder[]);
      }
    } catch {
      setOrders([]);
    }
  }

  async function loadCustomers() {
    try {
      const response = await fetch("/api/customers", { credentials: "include", cache: "no-store" });
      if (response.ok) {
        setCustomers((await response.json()) as CustomerChip[]);
      }
    } catch {
      setCustomers([]);
    }
  }

  useEffect(() => {
    void loadStock();
    void loadOrders();
    void loadCustomers();
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      setInstallOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const ready = stock?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const missing = stock?.filter((item) => item.quantity <= 0).length ?? 0;

  async function install() {
    if (installEvent) {
      await installEvent.prompt();
      setInstallEvent(null);
    }
    setInstallOpen(false);
  }

  async function submitOrder() {
    const items = Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId: Number(productId), quantity }));

    if (!customer) {
      setOrderMessage("Cadastre o cliente antes de revisar.");
      return;
    }
    if (items.length === 0) {
      setOrderMessage("Informe ao menos um produto.");
      return;
    }

    setOrderMessage("Registrando o pedido...");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({
          customerId: customer.id,
          paymentMethod,
          status: "rascunho",
          discountAmount: 0,
          items,
        }),
      });
      if (!response.ok) {
        setOrderMessage("Não foi possível registrar o pedido.");
        return;
      }
      const created = (await response.json()) as { id: number };
      const confirmed = await fetch(`/api/orders/${created.id}/confirm`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      setQuantities({});
      await loadOrders();
      setOrderMessage(confirmed.ok ? "Pedido confirmado." : "Pedido gravado como rascunho.");
    } catch {
      setOrderMessage("Não foi possível registrar o pedido.");
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-background text-foreground">
      <div className="flex flex-1 flex-col gap-4 px-4 pb-28 pt-6">
        {tab === "inicio" ? (
          <Home
            name={session?.name ?? "Vendedor"}
            readyLabel={stock ? `${amount(ready)} salgados prontos` : waitingMessage}
            orders={orders}
            onOrder={() => setTab("pedidos")}
            onStock={() => setTab("estoque")}
            onClients={() => setTab("clientes")}
            onLogout={() => {
              void logout().then(() => router.replace("/login"));
            }}
          />
        ) : null}
        {tab === "estoque" ? (
          <StockScreen
            stock={stock}
            message={stockMessage}
            ready={ready}
            missing={missing}
            onRefresh={() => void loadStock()}
          />
        ) : null}
        {tab === "pedidos" ? (
          <OrderScreen
            stock={stock}
            message={stockMessage}
            quantities={quantities}
            customer={customer}
            customers={customers}
            paymentMethod={paymentMethod}
            orderMessage={orderMessage}
            onQuantity={(productId, quantity) =>
              setQuantities((current) => ({ ...current, [productId]: quantity }))
            }
            onCustomer={setCustomer}
            onPayment={setPaymentMethod}
            onProspect={() => setTab("clientes")}
            onReview={() => void submitOrder()}
          />
        ) : null}
        {tab === "clientes" ? (
          <ProspectScreen
            onSaved={(saved) => {
              setCustomer(saved);
              setTab("pedidos");
            }}
          />
        ) : null}
      </div>
      <BottomNav tab={tab} onChange={setTab} />
      {installOpen && tab === "inicio" ? (
        <InstallSheet onInstall={() => void install()} onClose={() => setInstallOpen(false)} />
      ) : null}
    </div>
  );
}

function Home({
  name,
  readyLabel,
  orders,
  onOrder,
  onStock,
  onClients,
  onLogout,
}: {
  name: string;
  readyLabel: string;
  orders: SellerOrder[];
  onOrder: () => void;
  onStock: () => void;
  onClients: () => void;
  onLogout: () => void;
}) {
  const [hello, setHello] = useState("Olá");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setHello("Bom dia");
    else if (hour < 18) setHello("Boa tarde");
    else setHello("Boa noite");
  }, []);

  return (
    <>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/salgadostrigo-logo/icon-192x192.png" alt="" className="size-11 rounded-2xl" />
          <div>
            <p className="font-semibold">Salgados Trigo</p>
            <p className="text-sm text-muted-foreground">{hello}, {name}</p>
          </div>
        </div>
        <button type="button" onClick={onLogout} className="flex size-11 items-center justify-center rounded-2xl border border-border bg-card" aria-label="Sair">
          <Bell className="size-5 text-brand-brown-700" />
        </button>
      </header>
      <button
        type="button"
        onClick={onOrder}
        className="flex h-14 items-center justify-between rounded-[10px] bg-primary px-4 font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)]"
      >
        <span className="flex items-center gap-2">
          <Plus className="size-5" /> Novo pedido
        </span>
        <ChevronRight className="size-5" />
      </button>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onStock} className="rounded-2xl border border-border bg-card p-4 text-left">
          <Package className="mb-6 size-5 text-brand-brown-700" />
          <p className="font-semibold">Estoque</p>
          <p className="text-sm text-muted-foreground">{readyLabel}</p>
        </button>
        <button type="button" onClick={onClients} className="rounded-2xl border border-border bg-card p-4 text-left">
          <Users className="mb-6 size-5 text-brand-brown-700" />
          <p className="font-semibold">Clientes</p>
          <p className="text-sm text-muted-foreground">Cadastrar prospecção</p>
        </button>
      </div>
      <section className="rounded-2xl border border-border bg-card p-4">
        <h2 className="font-semibold">Meus pedidos de hoje</h2>
        {orders.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nenhum pedido seu neste dia.</p> : null}
        <ul className="mt-3 flex flex-col gap-2">
          {orders.map((order) => (
            <li key={order.id} className="flex justify-between text-sm">
              <span>Pedido {order.id} · {order.status}</span>
              <span>{money(order.totalAmount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function StockScreen({
  stock,
  message,
  ready,
  missing,
  onRefresh,
}: {
  stock: FinishedStock[] | null;
  message: string;
  ready: number;
  missing: number;
  onRefresh: () => void;
}) {
  return (
    <>
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Estoque</h1>
          <p className="text-sm text-muted-foreground">Salgados prontos · atualizado agora</p>
        </div>
        <button type="button" onClick={onRefresh} className="flex size-11 items-center justify-center rounded-2xl border border-border bg-card" aria-label="Atualizar saldo">
          <RefreshCw className="size-5 text-brand-brown-700" />
        </button>
      </header>
      <section className="rounded-2xl bg-brand-brown-900 p-4 text-white">
        {stock ? (
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-white/70">Total pronto para vender</p>
              <p className="text-3xl font-semibold">{amount(ready)} <span className="text-base font-medium">salgados</span></p>
            </div>
            <p className="text-sm text-brand-gold">{missing} esgotado{missing === 1 ? "" : "s"}</p>
          </div>
        ) : (
          <p className="text-sm text-white/80">{message}</p>
        )}
      </section>
      <ul className="flex flex-col gap-3">
        {stock?.map((item) => {
          const gone = item.quantity <= 0;
          return (
            <li key={item.productId} className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {item.currentSalePrice === null ? item.unit : `${money(item.currentSalePrice)} cada`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">{amount(item.quantity)}</p>
                <span className={gone ? "rounded-full bg-danger-bg px-2 py-0.5 text-xs text-danger" : "rounded-full bg-success-bg px-2 py-0.5 text-xs text-success"}>
                  {gone ? "Esgotado" : "Disponível"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-muted-foreground">Você vê só produto pronto. Custo e fornecedor não aparecem.</p>
    </>
  );
}

function OrderScreen({
  stock,
  message,
  quantities,
  customer,
  customers,
  paymentMethod,
  orderMessage,
  onQuantity,
  onCustomer,
  onPayment,
  onProspect,
  onReview,
}: {
  stock: FinishedStock[] | null;
  message: string;
  quantities: Record<number, number>;
  customer: CustomerChip | null;
  customers: CustomerChip[];
  paymentMethod: string;
  orderMessage: string;
  onQuantity: (productId: number, quantity: number) => void;
  onCustomer: (customer: CustomerChip) => void;
  onPayment: (method: string) => void;
  onProspect: () => void;
  onReview: () => void;
}) {
  const totalItems = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
  const totalAmount = (stock ?? []).reduce(
    (sum, item) => sum + (quantities[item.productId] ?? 0) * (item.currentSalePrice ?? 0),
    0,
  );

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Novo pedido</h1>
        <p className="text-sm text-muted-foreground">Escolha o cliente e os salgados prontos</p>
      </header>
      <button type="button" onClick={onProspect} className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-left">
        <span>
          <span className="block font-medium">{customer ? customer.name : "Cadastrar prospecção"}</span>
          <span className="text-sm text-muted-foreground">{customer ? customer.segment : "O cliente entra no pedido"}</span>
        </span>
        <span className="text-sm font-medium text-primary">Trocar</span>
      </button>
      {customers.length > 0 ? (
        <select
          className="h-12 rounded-[10px] border border-input bg-card px-3"
          value={customer?.id ?? ""}
          onChange={(event) => {
            const selected = customers.find((item) => item.id === Number(event.target.value));
            if (selected) onCustomer(selected);
          }}
        >
          <option value="">Escolher cliente cadastrado</option>
          {customers.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      ) : null}
      <select className="h-12 rounded-[10px] border border-input bg-card px-3" value={paymentMethod} onChange={(event) => onPayment(event.target.value)}>
        <option value="dinheiro">Dinheiro</option>
        <option value="pix">Pix</option>
        <option value="boleto">Boleto</option>
        <option value="prazo">Prazo</option>
        <option value="cartao">Cartão</option>
      </select>
      {stock ? (
        <ul className="flex flex-col gap-3">
          {stock.map((item) => {
            const quantity = quantities[item.productId] ?? 0;
            return (
              <li key={item.productId} className="rounded-2xl border border-border bg-card px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.currentSalePrice === null ? "" : `${money(item.currentSalePrice)} · `}pronto {amount(item.quantity)} {item.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" className="size-9 rounded-[10px] border border-border" onClick={() => onQuantity(item.productId, Math.max(0, quantity - 1))}>−</button>
                    <span className="w-8 text-center font-medium">{amount(quantity)}</span>
                    <button type="button" className="size-9 rounded-[10px] bg-primary text-primary-foreground" onClick={() => onQuantity(item.productId, quantity + 1)}>+</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{message}</p>
      )}
      {orderMessage ? <p className="text-sm text-muted-foreground">{orderMessage}</p> : null}
      <button type="button" onClick={onReview} className="flex h-14 items-center justify-between rounded-[10px] bg-primary px-4 font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)]">
        <span>{amount(totalItems)} salgados</span>
        <span>Revisar · {money(totalAmount)}</span>
      </button>
    </>
  );
}

function ProspectScreen({ onSaved }: { onSaved: (customer: CustomerChip) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [segment, setSegment] = useState("varejo");
  const [message, setMessage] = useState("");

  async function save() {
    setMessage("Cadastrando...");
    try {
      const response = await fetch("/api/customers/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({ name, phone, segment }),
      });
      if (!response.ok) {
        setMessage("Não foi possível cadastrar o cliente.");
        return;
      }
      const body = (await response.json()) as { id: number; name: string; segment: string };
      onSaved({ id: body.id, name: body.name, segment: body.segment });
    } catch {
      setMessage("Não foi possível cadastrar o cliente.");
    }
  }

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <p className="text-sm text-muted-foreground">Cadastrar prospecção</p>
      </header>
      <label className="flex flex-col gap-1 text-sm">
        Nome
        <input value={name} onChange={(event) => setName(event.target.value)} className="h-12 rounded-[10px] border border-input bg-card px-3" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Telefone
        <input value={phone} onChange={(event) => setPhone(event.target.value)} className="h-12 rounded-[10px] border border-input bg-card px-3" />
      </label>
      <div className="flex gap-2">
        {(["varejo", "atacado"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSegment(item)}
            className={item === segment ? "h-10 rounded-full bg-brand-brown-900 px-4 text-sm text-white" : "h-10 rounded-full border border-border bg-card px-4 text-sm"}
          >
            {item === "varejo" ? "Varejo" : "Atacado"}
          </button>
        ))}
      </div>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      <button type="button" onClick={() => void save()} className="h-12 rounded-[10px] bg-primary font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)]">
        Cadastrar prospecção
      </button>
    </>
  );
}

function BottomNav({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  const items: { id: Tab; label: string; icon: typeof HomeIcon }[] = [
    { id: "inicio", label: "Início", icon: HomeIcon },
    { id: "pedidos", label: "Pedidos", icon: ClipboardList },
    { id: "estoque", label: "Estoque", icon: Package },
    { id: "clientes", label: "Clientes", icon: Users },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-[430px] border-t border-border bg-card px-2 py-3">
      {items.map((item) => {
        const Icon = item.icon;
        const active = tab === item.id;
        return (
          <button key={item.id} type="button" onClick={() => onChange(item.id)} className={active ? "flex flex-1 flex-col items-center gap-1 text-xs text-primary" : "flex flex-1 flex-col items-center gap-1 text-xs text-muted-foreground"}>
            <Icon className="size-5" />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function InstallSheet({ onInstall, onClose }: { onInstall: () => void; onClose: () => void }) {
  const lines = [
    "Abre em tela cheia, como um aplicativo",
    "Instala pelo navegador",
    "O estoque é sempre consultado na hora, com dados novos",
  ];

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-brand-brown-950/40 px-4 pb-8">
      <section className="w-full max-w-[390px] rounded-[28px] bg-card p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <img src="/salgadostrigo-logo/icon-192x192.png" alt="" className="size-14 rounded-2xl" />
          <div>
            <h2 className="text-lg font-semibold">Instalar Salgados Trigo</h2>
            <p className="text-sm text-muted-foreground">Pedidos e estoque na tela inicial</p>
          </div>
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {lines.map((line) => (
            <li key={line} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 text-success" />
              {line}
            </li>
          ))}
        </ul>
        <button type="button" onClick={onInstall} className="mt-5 h-12 w-full rounded-[10px] bg-primary font-medium text-primary-foreground shadow-[0_4px_12px_rgba(232,89,12,.28)]">
          Instalar aplicativo
        </button>
        <button type="button" onClick={onClose} className="mt-3 w-full text-sm text-muted-foreground">
          Agora não
        </button>
      </section>
    </div>
  );
}