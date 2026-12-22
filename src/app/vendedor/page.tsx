"use client";

import { SellerApp } from "@/components/pwa/seller-app";
import { RequireSession } from "@/lib/session";

export default function VendedorPage() {
  return (
    <RequireSession allow="vendedor">
      <SellerApp />
    </RequireSession>
  );
}
