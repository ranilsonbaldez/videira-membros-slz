"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import CadastroWizard from "@/components/cadastro/CadastroWizard";

export default function CadastroPage() {
  const [cadastroConcluido, setCadastroConcluido] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-br from-[#3B5B9E] via-[#5B2C83] to-[#2F144A]">
      {/* Faixa superior nas cores da Videira */}
      <div className="h-1.5 w-full bg-videira-gradiente" />

      <main className="flex-1 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <header className="flex flex-col items-center text-center mb-6">
            <Link
              href="/"
              className="mb-3 flex w-full items-center justify-center rounded-2xl bg-white/95 px-6 py-4 shadow-md"
            >
              <Image
                src="/logo-videira.png"
                alt="Videira — Igreja em Células"
                width={360}
                height={140}
                sizes="(max-width: 768px) 100vw, 672px"
                className="h-20 sm:h-24 w-auto max-w-full object-contain"
                priority
              />
            </Link>

            <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-white/15 text-white border border-white/25 mb-2">
              Cadastro de Membros
            </span>

            {!cadastroConcluido && (
              <p className="text-sm text-white/85 mt-1">
                Preencha as 4 etapas abaixo para concluir seu registro.
              </p>
            )}
          </header>

          <CadastroWizard onConcluidoChange={setCadastroConcluido} />
        </div>
      </main>

      {/* Faixa inferior nas cores da Videira */}
      <div className="h-1.5 w-full bg-videira-gradiente" />
    </div>
  );
}
