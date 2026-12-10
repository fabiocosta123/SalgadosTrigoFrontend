import type { Metadata, Viewport } from "next";
import { RegisterServiceWorker } from "@/components/pwa/register-service-worker";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Salgados Trigo",
  description: "Pedidos e saldo do vendedor",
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
    <html
      lang="pt-BR"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <RegisterServiceWorker />
        {children}
      </body>
    </html>
  );
}
