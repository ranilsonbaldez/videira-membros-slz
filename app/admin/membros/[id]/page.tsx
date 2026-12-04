"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { onlyDigits, dataBRParaISO } from "@/lib/masks";
import { CelulaVideira } from "@/types/videira";

interface MembroDetalhe {
  id: string;
  rede: string;
  nome_completo: string;
  data_nascimento: string;
  sexo: string;
  celular: string | null;
  ocupacao: string | null;
  profissao: string | null;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  cidade: string;
  uf: string;
  pai_nome: string | null;
  pai_telefone: string | null;
  mae_nome: string | null;
  mae_telefone: string | null;
  responsavel_nome: string | null;
  responsavel_telefone: string | null;
  estado_civil: string | null;
  tem_filhos: boolean | null;
  quantidade_filhos: number | null;
  batizado: boolean | null;
  encontro_com_deus: boolean | null;
  fez_cursao: boolean;
  fez_ctl: boolean;
  fez_apocalipse: boolean;
  fez_curso_noivos: boolean;
  fez_casais_radicais: boolean;
  fez_criacao_filhos: boolean;
  fez_financas: boolean;
  celula: string | null;
}

function isoParaBR(dataISO?: string | null): string {
  if (!dataISO) return "—";
  const limpa = dataISO.split("T")[0];
  const partes = limpa.split("-");
  if (partes.length !== 3) return dataISO;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function rotuloEstadoCivil(estado?: string | null): string {
  switch (estado) {
    case "solteiro":
      return "Solteiro(a)";
    case "casado":
      return "Casado(a)";
    case "viuvo":
      return "Viúvo(a)";
    case "divorciado":
      return "Divorciado(a)";
    default:
      return estado || "—";
  }
}

function rotuloOcupacao(ocupacao?: string | null): string {
  switch (ocupacao) {
    case "estudante":
      return "Estudante/Universitário(a)";
    case "Atuação Profissional/Autônomo(a)":
      return "Atuação Profissional/Autônomo(a)";
    case "outro":
      return "Outro";
    default:
      return ocupacao || "—";
  }
}

function formatarCelulaExibicao(celula?: string | null): string {
  if (!celula) return "—";
  if (celula === "nao_participa_com_interesse") {
    return "Não participa (deseja participar)";
  }
  if (celula === "nao_participa") {
    return "Não participa";
  }
  return celula;
}

function DetalhesMembroConteudo() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [membro, setMembro] = useState<MembroDetalhe | null>(null);
  const [rascunho, setRascunho] = useState<MembroDetalhe | null>(null);
  const [dataNascBR, setDataNascBR] = useState("");
  const [editando, setEditando] = useState(false);
  const [celulas, setCelulas] = useState<CelulaVideira[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [mensagem, setMensagem] = useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  useEffect(() => {
    if (!id) return;
    let ativo = true;

    async function carregarDados() {
      setCarregando(true);
      setMensagem(null);

      const [{ data: membroData, error: membroError }, { data: celulasData }] =
        await Promise.all([
          supabase.from("videira_membros").select("*").eq("id", id).single(),
          supabase
            .from("videira_celulas")
            .select("id, nome, segmento, lider, ativa")
            .eq("ativa", true)
            .order("nome", { ascending: true }),
        ]);

      if (!ativo) return;

      if (membroError || !membroData) {
        setMensagem({
          tipo: "erro",
          texto: "Não foi possível carregar os dados deste membro.",
        });
        setCarregando(false);
        return;
      }

      const registro = membroData as MembroDetalhe;
      setMembro(registro);
      setRascunho(registro);
      setDataNascBR(
        registro.data_nascimento ? isoParaBR(registro.data_nascimento) : "",
      );
      if (celulasData) setCelulas(celulasData as CelulaVideira[]);
      setCarregando(false);
    }

    void carregarDados();
    return () => {
      ativo = false;
    };
  }, [id]);

  function atualizarRascunho<K extends keyof MembroDetalhe>(
    campo: K,
    valor: MembroDetalhe[K],
  ) {
    setRascunho((prev) => (prev ? { ...prev, [campo]: valor } : prev));
    if (mensagem) setMensagem(null);
  }

  function iniciarEdicao() {
    if (!membro) return;
    setRascunho({ ...membro });
    setDataNascBR(
      membro.data_nascimento ? isoParaBR(membro.data_nascimento) : "",
    );
    setEditando(true);
    setMensagem(null);
  }

  function cancelarEdicao() {
    if (!membro) return;
    setRascunho({ ...membro });
    setDataNascBR(
      membro.data_nascimento ? isoParaBR(membro.data_nascimento) : "",
    );
    setEditando(false);
    setMensagem(null);
  }

  async function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    if (!rascunho || salvando) return;

    const dataISO = dataBRParaISO(dataNascBR);
    if (!rascunho.nome_completo?.trim() || !dataISO) {
      setMensagem({
        tipo: "erro",
        texto:
          "Informe o nome completo e uma data de nascimento válida (dd/mm/aaaa).",
      });
      return;
    }

    setSalvando(true);
    setMensagem(null);

    const isKids = rascunho.rede === "kids";

    const payloadAtualizado = {
      rede: rascunho.rede,
      nome_completo: rascunho.nome_completo.trim().toUpperCase(),
      data_nascimento: dataISO,
      sexo: rascunho.sexo,
      celular: isKids ? null : onlyDigits(rascunho.celular ?? "") || null,
      ocupacao: isKids ? null : rascunho.ocupacao || null,
      profissao: isKids ? null : rascunho.profissao?.trim() || null,

      cep: onlyDigits(rascunho.cep ?? ""),
      logradouro: rascunho.logradouro?.trim() ?? "",
      numero: rascunho.numero?.trim() ?? "",
      complemento: rascunho.complemento?.trim() || null,
      bairro: rascunho.bairro?.trim() ?? "",
      cidade: rascunho.cidade?.trim() ?? "",
      uf: rascunho.uf?.trim().toUpperCase() ?? "",

      pai_nome: isKids ? rascunho.pai_nome?.trim() || null : null,
      pai_telefone: isKids
        ? onlyDigits(rascunho.pai_telefone ?? "") || null
        : null,
      mae_nome: isKids ? rascunho.mae_nome?.trim() || null : null,
      mae_telefone: isKids
        ? onlyDigits(rascunho.mae_telefone ?? "") || null
        : null,
      responsavel_nome: isKids
        ? rascunho.responsavel_nome?.trim() || null
        : null,
      responsavel_telefone: isKids
        ? onlyDigits(rascunho.responsavel_telefone ?? "") || null
        : null,

      estado_civil: isKids ? null : rascunho.estado_civil || null,
      tem_filhos: isKids ? null : Boolean(rascunho.tem_filhos),
      quantidade_filhos:
        !isKids && rascunho.tem_filhos
          ? Number(rascunho.quantidade_filhos) || 1
          : null,

      batizado: isKids ? null : Boolean(rascunho.batizado),
      encontro_com_deus: isKids ? null : Boolean(rascunho.encontro_com_deus),
      fez_cursao: isKids ? false : Boolean(rascunho.fez_cursao),
      fez_ctl: isKids ? false : Boolean(rascunho.fez_ctl),
      fez_apocalipse: isKids ? false : Boolean(rascunho.fez_apocalipse),
      fez_curso_noivos: isKids ? false : Boolean(rascunho.fez_curso_noivos),
      fez_casais_radicais: isKids
        ? false
        : Boolean(rascunho.fez_casais_radicais),
      fez_criacao_filhos: isKids ? false : Boolean(rascunho.fez_criacao_filhos),
      fez_financas: isKids ? false : Boolean(rascunho.fez_financas),
      celula: rascunho.celula?.trim() || null,
    };

    const { error } = await supabase
      .from("videira_membros")
      .update(payloadAtualizado)
      .eq("id", rascunho.id);

    setSalvando(false);

    if (error) {
      setMensagem({
        tipo: "erro",
        texto: `Erro ao salvar alterações: ${error.message}`,
      });
      return;
    }

    const salvo: MembroDetalhe = {
      ...rascunho,
      ...payloadAtualizado,
    };

    setMembro(salvo);
    setRascunho(salvo);
    setEditando(false);
    setMensagem({
      tipo: "sucesso",
      texto: "Dados do membro atualizados com sucesso.",
    });
  }

  async function handleExcluir() {
    if (!membro || excluindo) return;
    setExcluindo(true);

    const { error } = await supabase
      .from("videira_membros")
      .delete()
      .eq("id", membro.id);

    setExcluindo(false);

    if (error) {
      setConfirmarExclusao(false);
      setMensagem({
        tipo: "erro",
        texto: `Erro ao excluir cadastro: ${error.message}`,
      });
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  if (carregando) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 text-sm text-slate-600">
        Carregando ficha do membro...
      </div>
    );
  }

  if (!membro || !rascunho) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 space-y-4">
        <p className="text-sm font-medium text-red-700">
          {mensagem?.texto || "Membro não encontrado."}
        </p>
        <Link
          href="/admin"
          className="inline-block rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Voltar ao painel
        </Link>
      </div>
    );
  }

  const dadosAtivos = editando ? rascunho : membro;
  const isKids = dadosAtivos.rede === "kids";

  const trilhoMarcados = [
    dadosAtivos.fez_cursao && "Cursão",
    dadosAtivos.fez_ctl && "CTL",
    dadosAtivos.fez_apocalipse && "Apocalipse",
  ].filter(Boolean) as string[];

  const escolaFamiliaMarcados = [
    dadosAtivos.fez_curso_noivos && "Curso de Noivos",
    dadosAtivos.fez_casais_radicais && "Casais Radicais",
    dadosAtivos.fez_criacao_filhos && "Criação de Filhos",
    dadosAtivos.fez_financas && "Finanças",
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen bg-slate-50 text-[#1B263B]">
      <header className="bg-[#1B263B] text-white px-4 py-4 shadow">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/admin"
              className="text-xs text-slate-300 hover:text-white transition-colors"
            >
              ← Voltar para Lista de Membros
            </Link>
            <h1 className="text-lg sm:text-xl font-bold mt-0.5">
              Detalhes do Membro
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {!editando ? (
              <>
                <button
                  type="button"
                  onClick={iniciarEdicao}
                  className="px-4 py-2 rounded-xl bg-[#5B2C83] hover:bg-[#461F66] text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmarExclusao(true)}
                  className="px-4 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  Excluir
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={cancelarEdicao}
                  disabled={salvando}
                  className="px-4 py-2 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-medium cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="form-detalhes-membro"
                  disabled={salvando}
                  className="px-4 py-2 rounded-xl bg-[#5B2C83] hover:bg-[#461F66] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  {salvando ? "Salvando..." : "Salvar alterações"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <form
          id="form-detalhes-membro"
          onSubmit={handleSalvar}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-8 space-y-6"
        >
          {mensagem && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                mensagem.tipo === "sucesso"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {mensagem.texto}
            </div>
          )}

          <div className="rounded-xl bg-[#3B5B9E]/10 border border-[#3B5B9E]/25 p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1B263B]">
                {editando
                  ? "Editando ficha do membro"
                  : dadosAtivos.nome_completo || "Ficha do membro"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {editando
                  ? "Altere os campos necessários — inclusive a rede — e clique em Salvar alterações."
                  : "Visualização completa do cadastro. Clique em Editar para alterar qualquer informação."}
              </p>
            </div>
            {/* <span className="rounded-lg bg-[#5B2C83] px-3 py-1 text-xs font-bold uppercase text-white">
              {dadosAtivos.rede || "—"}
            </span> */}
          </div>

          {/* 1. Dados Pessoais */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5B2C83]">
              1. Dados Pessoais
            </div>

            {!editando ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[#1B263B]">
                <div>
                  <span className="text-slate-500">Nome: </span>
                  <strong>{dadosAtivos.nome_completo || "—"}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Rede: </span>
                  <strong className="capitalize">
                    {dadosAtivos.rede || "—"}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-500">Nascimento: </span>
                  <strong>{isoParaBR(dadosAtivos.data_nascimento)}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Sexo: </span>
                  <strong className="capitalize">
                    {dadosAtivos.sexo || "—"}
                  </strong>
                </div>
                {!isKids && (
                  <>
                    <div>
                      <span className="text-slate-500">Celular: </span>
                      <strong>{dadosAtivos.celular || "—"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Ocupação: </span>
                      <strong>{rotuloOcupacao(dadosAtivos.ocupacao)}</strong>
                    </div>
                    {dadosAtivos.profissao && (
                      <div className="sm:col-span-2">
                        <span className="text-slate-500">
                          Profissão / Atividade:{" "}
                        </span>
                        <strong>{dadosAtivos.profissao}</strong>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#1B263B]">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Rede
                  </label>
                  <select
                    value={rascunho.rede}
                    onChange={(e) => atualizarRascunho("rede", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="kids">Kids</option>
                    <option value="jovens">Jovens</option>
                    <option value="adultos">Adultos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={rascunho.nome_completo}
                    onChange={(e) =>
                      atualizarRascunho("nome_completo", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nascimento (dd/mm/aaaa)
                  </label>
                  <input
                    type="text"
                    value={dataNascBR}
                    onChange={(e) => setDataNascBR(e.target.value)}
                    placeholder="dd/mm/aaaa"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Sexo
                  </label>
                  <select
                    value={rascunho.sexo}
                    onChange={(e) => atualizarRascunho("sexo", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                  </select>
                </div>

                {!isKids && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Celular
                      </label>
                      <input
                        type="text"
                        value={rascunho.celular ?? ""}
                        onChange={(e) =>
                          atualizarRascunho("celular", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Ocupação
                      </label>
                      <select
                        value={rascunho.ocupacao ?? ""}
                        onChange={(e) =>
                          atualizarRascunho("ocupacao", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        <option value="">Não informado</option>
                        <option value="estudante">
                          Estudante/Universitário(a)
                        </option>
                        <option value="Atuação Profissional/Autônomo(a)">
                          Atuação Profissional/Autônomo(a)
                        </option>
                        <option value="outro">Outro</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Profissão / Atividade
                      </label>
                      <input
                        type="text"
                        value={rascunho.profissao ?? ""}
                        onChange={(e) =>
                          atualizarRascunho("profissao", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 2. Endereço */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5B2C83]">
              2. Endereço
            </div>

            {!editando ? (
              <div className="text-[#1B263B] space-y-1">
                <p>
                  <strong>{dadosAtivos.logradouro || "—"}</strong>,{" "}
                  {dadosAtivos.numero || "—"}
                  {dadosAtivos.complemento
                    ? ` — ${dadosAtivos.complemento}`
                    : ""}
                </p>
                <p className="text-slate-600">
                  Bairro:{" "}
                  <strong className="text-[#1B263B]">
                    {dadosAtivos.bairro || "—"}
                  </strong>{" "}
                  - {dadosAtivos.cidade || "—"}/{dadosAtivos.uf || "—"} • CEP:{" "}
                  <strong className="text-[#1B263B]">
                    {dadosAtivos.cep || "—"}
                  </strong>
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-[#1B263B]">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    CEP
                  </label>
                  <input
                    type="text"
                    value={rascunho.cep ?? ""}
                    onChange={(e) => atualizarRascunho("cep", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Logradouro
                  </label>
                  <input
                    type="text"
                    value={rascunho.logradouro ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("logradouro", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Número
                  </label>
                  <input
                    type="text"
                    value={rascunho.numero ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("numero", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={rascunho.bairro ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("bairro", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={rascunho.cidade ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("cidade", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    UF
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={rascunho.uf ?? ""}
                    onChange={(e) => atualizarRascunho("uf", e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Complemento
                  </label>
                  <input
                    type="text"
                    value={rascunho.complemento ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("complemento", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Família */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5B2C83]">
              3. Família
            </div>

            {!editando ? (
              isKids ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#1B263B]">
                  {dadosAtivos.pai_nome && (
                    <div>
                      <span className="text-slate-500">Pai: </span>
                      <strong>{dadosAtivos.pai_nome}</strong> (
                      {dadosAtivos.pai_telefone || "—"})
                    </div>
                  )}
                  {dadosAtivos.mae_nome && (
                    <div>
                      <span className="text-slate-500">Mãe: </span>
                      <strong>{dadosAtivos.mae_nome}</strong> (
                      {dadosAtivos.mae_telefone || "—"})
                    </div>
                  )}
                  {dadosAtivos.responsavel_nome && (
                    <div className="sm:col-span-2">
                      <span className="text-slate-500">Responsável: </span>
                      <strong>{dadosAtivos.responsavel_nome}</strong> (
                      {dadosAtivos.responsavel_telefone || "—"})
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#1B263B]">
                  <div>
                    <span className="text-slate-500">Estado civil: </span>
                    <strong>
                      {rotuloEstadoCivil(dadosAtivos.estado_civil)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Possui filhos: </span>
                    <strong>
                      {dadosAtivos.tem_filhos
                        ? `Sim (${dadosAtivos.quantidade_filhos || 1})`
                        : "Não"}
                    </strong>
                  </div>
                </div>
              )
            ) : isKids ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#1B263B]">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pai
                  </label>
                  <input
                    type="text"
                    value={rascunho.pai_nome ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("pai_nome", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Telefone do pai
                  </label>
                  <input
                    type="text"
                    value={rascunho.pai_telefone ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("pai_telefone", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mãe
                  </label>
                  <input
                    type="text"
                    value={rascunho.mae_nome ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("mae_nome", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Telefone da mãe
                  </label>
                  <input
                    type="text"
                    value={rascunho.mae_telefone ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("mae_telefone", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Responsável
                  </label>
                  <input
                    type="text"
                    value={rascunho.responsavel_nome ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("responsavel_nome", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Telefone do responsável
                  </label>
                  <input
                    type="text"
                    value={rascunho.responsavel_telefone ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("responsavel_telefone", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[#1B263B]">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Estado civil
                  </label>
                  <select
                    value={rascunho.estado_civil ?? ""}
                    onChange={(e) =>
                      atualizarRascunho("estado_civil", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Não informado</option>
                    <option value="solteiro">Solteiro(a)</option>
                    <option value="casado">Casado(a)</option>
                    <option value="viuvo">Viúvo(a)</option>
                    <option value="divorciado">Divorciado(a)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Possui filhos?
                  </label>
                  <select
                    value={rascunho.tem_filhos ? "sim" : "nao"}
                    onChange={(e) =>
                      atualizarRascunho("tem_filhos", e.target.value === "sim")
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="nao">Não</option>
                    <option value="sim">Sim</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Quantidade de filhos
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!rascunho.tem_filhos}
                    value={rascunho.quantidade_filhos ?? ""}
                    onChange={(e) =>
                      atualizarRascunho(
                        "quantidade_filhos",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Vida na Igreja */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5B2C83]">
              4. Vida na Igreja
            </div>

            {!editando ? (
              <div className="space-y-1.5 text-[#1B263B]">
                <div>
                  <span className="text-slate-500">Célula: </span>
                  <strong>{formatarCelulaExibicao(dadosAtivos.celula)}</strong>
                </div>
                {!isKids && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-slate-500">
                          Batizado nas águas:{" "}
                        </span>
                        <strong>{dadosAtivos.batizado ? "Sim" : "Não"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">
                          Encontro com Deus:{" "}
                        </span>
                        <strong>
                          {dadosAtivos.encontro_com_deus ? "Sim" : "Não"}
                        </strong>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">
                        Trilho do Vencedor:{" "}
                      </span>
                      <strong>
                        {trilhoMarcados.length > 0
                          ? trilhoMarcados.join(", ")
                          : "Nenhum marcado"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">
                        Escola da Família:{" "}
                      </span>
                      <strong>
                        {escolaFamiliaMarcados.length > 0
                          ? escolaFamiliaMarcados.join(", ")
                          : "Nenhum marcado"}
                      </strong>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-4 text-[#1B263B]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Célula / Situação
                    </label>
                    <input
                      list="lista-celulas-detalhe"
                      type="text"
                      value={rascunho.celula ?? ""}
                      onChange={(e) =>
                        atualizarRascunho("celula", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <datalist id="lista-celulas-detalhe">
                      <option value="nao_participa" />
                      <option value="nao_participa_com_interesse" />
                      {celulas.map((c) => (
                        <option key={c.id} value={c.nome} />
                      ))}
                    </datalist>
                  </div>

                  {!isKids && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Batizado nas águas
                        </label>
                        <select
                          value={rascunho.batizado ? "sim" : "nao"}
                          onChange={(e) =>
                            atualizarRascunho(
                              "batizado",
                              e.target.value === "sim",
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          <option value="nao">Não</option>
                          <option value="sim">Sim</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Encontro com Deus
                        </label>
                        <select
                          value={rascunho.encontro_com_deus ? "sim" : "nao"}
                          onChange={(e) =>
                            atualizarRascunho(
                              "encontro_com_deus",
                              e.target.value === "sim",
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          <option value="nao">Não</option>
                          <option value="sim">Sim</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                {!isKids && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
                    {(
                      [
                        ["fez_cursao", "Cursão"],
                        ["fez_ctl", "CTL"],
                        ["fez_apocalipse", "Apocalipse"],
                        ["fez_curso_noivos", "Curso de Noivos"],
                        ["fez_casais_radicais", "Casais Radicais"],
                        ["fez_criacao_filhos", "Criação de Filhos"],
                        ["fez_financas", "Finanças"],
                      ] as const
                    ).map(([campo, rotulo]) => (
                      <label
                        key={campo}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(rascunho[campo])}
                          onChange={(e) =>
                            atualizarRascunho(campo, e.target.checked)
                          }
                          className="rounded border-slate-300"
                        />
                        <span>{rotulo}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
      </main>

      {/* Modal de confirmação de exclusão */}
      {confirmarExclusao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Confirmar exclusão
            </h3>
            <p className="text-sm text-slate-600">
              Tem certeza de que deseja excluir o cadastro de{" "}
              <strong className="text-slate-900">{membro.nome_completo}</strong>
              ? Essa ação remove o registro do banco de dados e não pode ser
              desfeita.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmarExclusao(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={handleExcluir}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {excluindo ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DetalhesMembroPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-6 text-sm text-slate-600">
          Carregando detalhes do membro...
        </div>
      }
    >
      <DetalhesMembroConteudo />
    </Suspense>
  );
}
