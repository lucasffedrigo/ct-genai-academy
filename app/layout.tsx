import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CT-GenAI Academy", template: "%s | CT-GenAI Academy" },
  description: "Preparação independente para a certificação ISTQB CT-GenAI v1.1.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
