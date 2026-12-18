"use client";

import { useState } from "react";
import { CadastroFormData, CelulaVideira } from "@/types/videira";

interface Props {
  formData: CadastroFormData;
  updateFields: (fields: Partial<CadastroFormData>) => void;
  celulas: CelulaVideira[];
}

export default function Step4VidaIgreja({
  formData,
  updateFields,
  celulas,
}: Props) {
  const isKids = formData.rede === "kids";

  const celulasFiltradas = celulas.filter((celula) => {
    if (!formData.rede) return true;
    return celula.segmento === formData.rede;
  });

  const celulasOrdenadas = [...celulasFiltradas].sort((a, b) =>
    a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }),
  );

  const valorEstaNaLista = celulasOrdenadas.some(
    (c) => c.nome === formData.celula_outra_nome,
  );

  const [usandoOutra, setUsandoOutra] = useState(
    Boolean(formData.celula_outra_nome && !valorEstaNaLista),
  );

  const valorSelect = usandoOutra
    ? "__outra__"
    : valorEstaNaLista
      ? formData.celula_outra_nome
      : "";

  return (
    <div className="space-y-6">
      {!isKids && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1B263B] mb-1">
                É batizado nas águas? *
              </label>
              <select
                value={formData.batizado}
                onChange={(e) =>
                  updateFields({
                    batizado: e.target.value as "sim" | "nao" | "",
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#1B263B] bg-white focus:outline-none focus:border-[#5B2C83]"
              >
                <option value="">Selecione...</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1B263B] mb-1">
                Fez Encontro com Deus? *
              </label>
              <select
                value={formData.encontro_com_deus}
                onChange={(e) =>
                  updateFields({
                    encontro_com_deus: e.target.value as "sim" | "nao" | "",
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#1B263B] bg-white focus:outline-none focus:border-[#5B2C83]"
              >
                <option value="">Selecione...</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
              <div className="text-sm font-semibold text-[#1B263B]">
                Trilho do Vencedor
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_cursao}
                  onChange={(e) =>
                    updateFields({ fez_cursao: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Cursão
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_ctl}
                  onChange={(e) => updateFields({ fez_ctl: e.target.checked })}
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                CTL
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_apocalipse}
                  onChange={(e) =>
                    updateFields({ fez_apocalipse: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Apocalipse
              </label>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
              <div className="text-sm font-semibold text-[#1B263B]">
                Escola da Família
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_curso_noivos}
                  onChange={(e) =>
                    updateFields({ fez_curso_noivos: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Curso de Noivos
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_casais_radicais}
                  onChange={(e) =>
                    updateFields({ fez_casais_radicais: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Casais Radicais
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_criacao_filhos}
                  onChange={(e) =>
                    updateFields({ fez_criacao_filhos: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Criação de Filhos
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.fez_financas}
                  onChange={(e) =>
                    updateFields({ fez_financas: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#5B2C83]"
                />
                Finanças
              </label>
            </div>
          </div>
        </>
      )}

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#1B263B]">
          Participa de uma Célula? *
        </label>
        <select
          value={formData.opcao_celula}
          onChange={(e) => {
            const val = e.target.value as "sim" | "nao" | "";
            if (val !== "sim") {
              setUsandoOutra(false);
            }
            updateFields({
              opcao_celula: val,
              celula_outra_nome:
                val === "sim" ? formData.celula_outra_nome : "",
              desejo_participar_celula:
                val === "nao" ? formData.desejo_participar_celula : false,
            });
          }}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#1B263B] bg-white focus:outline-none focus:border-[#5B2C83]"
        >
          <option value="">Selecione...</option>
          <option value="sim">Sim</option>
          <option value="nao">Não</option>
        </select>

        {formData.opcao_celula === "sim" && (
          <div className="mt-3 space-y-2.5">
            <label className="block text-sm font-medium text-[#1B263B]">
              Selecione a Célula *
            </label>
            <select
              value={valorSelect}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "__outra__") {
                  setUsandoOutra(true);
                  updateFields({ celula_outra_nome: "" });
                } else {
                  setUsandoOutra(false);
                  updateFields({ celula_outra_nome: val });
                }
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#1B263B] bg-white focus:outline-none focus:border-[#5B2C83]"
            >
              <option value="">Selecione uma célula...</option>
              {celulasOrdenadas.map((celula) => (
                <option key={celula.id} value={celula.nome}>
                  {celula.nome}
                </option>
              ))}
              <option value="__outra__">Outra (não listada)</option>
            </select>

            {usandoOutra && (
              <input
                type="text"
                value={formData.celula_outra_nome}
                onChange={(e) =>
                  updateFields({
                    celula_outra_nome: e.target.value.toUpperCase(),
                  })
                }
                placeholder="DIGITE O NOME DA CÉLULA"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#1B263B] uppercase focus:outline-none focus:border-[#5B2C83]"
              />
            )}
          </div>
        )}

        {formData.opcao_celula === "nao" && (
          <label className="flex items-center gap-2.5 pt-1 text-sm text-[#1B263B] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(formData.desejo_participar_celula)}
              onChange={(e) =>
                updateFields({ desejo_participar_celula: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-[#5B2C83] focus:ring-[#5B2C83]"
            />
            <span>Desejo participar de uma Célula</span>
          </label>
        )}
      </div>
    </div>
  );
}
