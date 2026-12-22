import type { Metadata, Viewport } from "next";
import { RegisterServiceWorker } from "@/components/pwa/register-service-worker";
import { SessionProvider } from "@/lib/session";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Salgados Trigo",
  description: "Gestão da fábrica e pedidos do vendedor",
  applicationName: "Salgados Trigo",
  appleWebApp: {
    capable: true,
    title: "Salgados Trigo",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/salgadostrigo-logo/icon-192x192.png",
    apple: "/salgadostrigo-logo/icon-192x192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#E8590C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={cn("h-full", "antialiased", "font-sans", inter.variable)}>
      <body className="min-h-full flex flex-col">
        <RegisterServiceWorker />
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
