import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://videira-membros-slz.vercel.app"),
  title: "Cadastro de Membros Igreja Videira SLZ",
  description: "Sistema de cadastro de membros da Igreja Videira SLZ",
  openGraph: {
    title: "Cadastro de Membros Igreja Videira SLZ",
    description:
      "Sistema de cadastro de membros da Igreja Videira em São Luís - MA",
    url: "/",
    siteName: "Igreja Videira SLZ",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/og-cadastro.png",
        width: 1200,
        height: 630,
        alt: "Cadastro de Membros Igreja Videira SLZ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cadastro de Membros Igreja Videira SLZ",
    description: "Sistema de cadastro de membros da Igreja Videira SLZ",
    images: ["/og-cadastro.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
