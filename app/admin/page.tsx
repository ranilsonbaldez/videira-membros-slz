"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";
import LoginAdminCard from "@/components/admin/LoginAdminCard";
import { NovoMembroPayload } from "@/types/videira";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export interface MembroRegistro extends NovoMembroPayload {
  id: string;
  created_at?: string;
}

type ChaveCursoBooleano =
  | "encontro_com_deus"
  | "fez_cursao"
  | "fez_ctl"
  | "fez_apocalipse"
  | "fez_curso_noivos"
  | "fez_casais_radicais"
  | "fez_criacao_filhos"
  | "fez_financas";

const CURSOS_MAP: { key: ChaveCursoBooleano; label: string }[] = [
  { key: "encontro_com_deus", label: "Encontro com Deus" },
  { key: "fez_cursao", label: "Cursão" },
  { key: "fez_ctl", label: "CTL" },
  { key: "fez_apocalipse", label: "Apocalipse" },
  { key: "fez_curso_noivos", label: "Curso de Noivos" },
  { key: "fez_casais_radicais", label: "Casais Radicais" },
  { key: "fez_criacao_filhos", label: "Criação de Filhos" },
  { key: "fez_financas", label: "Finanças" },
];

const MESES = [
  { valor: "01", nome: "Janeiro" },
  { valor: "02", nome: "Fevereiro" },
  { valor: "03", nome: "Março" },
  { valor: "04", nome: "Abril" },
  { valor: "05", nome: "Maio" },
  { valor: "06", nome: "Junho" },
  { valor: "07", nome: "Julho" },
  { valor: "08", nome: "Agosto" },
  { valor: "09", nome: "Setembro" },
  { valor: "10", nome: "Outubro" },
  { valor: "11", nome: "Novembro" },
  { valor: "12", nome: "Dezembro" },
];

function extrairMesNascimento(dataNasc?: string | null): string | null {
  if (!dataNasc) return null;
  if (dataNasc.includes("/")) {
    return dataNasc.split("/")[1]?.padStart(2, "0") ?? null;
  }
  if (dataNasc.includes("-")) {
    return dataNasc.split("-")[1]?.padStart(2, "0") ?? null;
  }
  return null;
}

function calcularIdade(dataNasc?: string | null): number | null {
  if (!dataNasc) return null;
  let dia = 0;
  let mes = 0;
  let ano = 0;

  if (dataNasc.includes("/")) {
    const [d, m, a] = dataNasc.split("/").map(Number);
    dia = d;
    mes = m;
    ano = a;
  } else if (dataNasc.includes("-")) {
    const [a, m, d] = dataNasc.split("-").map(Number);
    dia = d;
    mes = m;
    ano = a;
  }

  if (!dia || !mes || !ano) return null;
  const hoje = new Date();
  let idade = hoje.getFullYear() - ano;
  const mesAtual = hoje.getMonth() + 1;
  if (mesAtual < mes || (mesAtual === mes && hoje.getDate() < dia)) {
    idade--;
  }
  return idade;
}

function listarCursosConcluidos(membro: MembroRegistro): string[] {
  return CURSOS_MAP.filter((c) => Boolean(membro[c.key])).map((c) => c.label);
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [membros, setMembros] = useState<MembroRegistro[]>([]);
  const [loadingMembros, setLoadingMembros] = useState(false);

  const [busca, setBusca] = useState("");
  const [rede, setRede] = useState("");
  const [sexo, setSexo] = useState("");
  const [bairro, setBairro] = useState("");
  const [celulaFiltro, setCelulaFiltro] = useState("todas"); // "todas" | "com_celula" | "sem_celula" | nome da célula
  const [batizadoFiltro, setBatizadoFiltro] = useState("todos"); // "todos" | "batizados" | "nao_batizados"
  const [cursoSelecionado, setCursoSelecionado] = useState<string>("");
  const [cursoStatus, setCursoStatus] = useState<"todos" | "fez" | "nao_fez">(
    "todos",
  );
  const [mesAniversario, setMesAniversario] = useState("");
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function definirMesAtual() {
      await Promise.resolve();
      if (!ativo) return;
      const mesAtual = String(new Date().getMonth() + 1).padStart(2, "0");
      setMesAniversario(mesAtual);
    }

    void definirMesAtual();

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, novaSessao) => {
      setSession(novaSessao);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;

    let ativo = true;

    async function carregarMembros() {
      setLoadingMembros(true);
      const { data, error } = await supabase
        .from("videira_membros")
        .select("*")
        .order("nome_completo", { ascending: true });

      if (!ativo) return;
      if (!error && data) {
        setMembros(data as MembroRegistro[]);
      }
      setLoadingMembros(false);
    }

    void carregarMembros();

    return () => {
      ativo = false;
    };
  }, [session]);

  const bairrosUnicos = useMemo(() => {
    const set = new Set<string>();
    membros.forEach((m) => {
      if (m.bairro?.trim()) set.add(m.bairro.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [membros]);

  const celulasUnicas = useMemo(() => {
    const set = new Set<string>();
    membros.forEach((m) => {
      if (m.celula?.trim()) set.add(m.celula.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [membros]);

  const membrosFiltrados = useMemo(() => {
    return membros.filter((m) => {
      if (busca.trim()) {
        const termo = busca.toLowerCase();
        const matchNome = m.nome_completo?.toLowerCase().includes(termo);
        const matchCelular = m.celular?.toLowerCase().includes(termo);
        if (!matchNome && !matchCelular) return false;
      }

      if (rede && m.rede !== rede) return false;
      if (sexo && m.sexo !== sexo) return false;

      if (
        bairro &&
        m.bairro?.trim().toLowerCase() !== bairro.trim().toLowerCase()
      ) {
        return false;
      }

      const temCelula = Boolean(m.celula && m.celula.trim().length > 0);
      if (celulaFiltro === "com_celula" && !temCelula) return false;
      if (celulaFiltro === "sem_celula" && temCelula) return false;
      if (
        celulaFiltro !== "todas" &&
        celulaFiltro !== "com_celula" &&
        celulaFiltro !== "sem_celula" &&
        m.celula?.trim() !== celulaFiltro
      ) {
        return false;
      }

      if (batizadoFiltro === "batizados" && !m.batizado) return false;
      if (batizadoFiltro === "nao_batizados" && m.batizado) return false;

      if (cursoSelecionado && cursoStatus !== "todos") {
        const chave = cursoSelecionado as ChaveCursoBooleano;
        const fezCurso = Boolean(m[chave]);
        if (cursoStatus === "fez" && !fezCurso) return false;
        if (cursoStatus === "nao_fez" && fezCurso) return false;
      }

      return true;
    });
  }, [
    membros,
    busca,
    rede,
    sexo,
    bairro,
    celulaFiltro,
    batizadoFiltro,
    cursoSelecionado,
    cursoStatus,
  ]);

  const metricas = useMemo(() => {
    let homens = 0;
    let mulheres = 0;
    let criancas = 0;
    const porRede: Record<string, number> = {
      kids: 0,
      jovens: 0,
      adultos: 0,
    };

    membrosFiltrados.forEach((m) => {
      if (m.sexo === "masculino") homens++;
      if (m.sexo === "feminino") mulheres++;

      if (m.rede) {
        porRede[m.rede] = (porRede[m.rede] || 0) + 1;
      }

      const idade = calcularIdade(m.data_nascimento);
      if (m.rede === "kids" || (idade !== null && idade < 12)) {
        criancas++;
      }
    });

    return {
      total: membrosFiltrados.length,
      homens,
      mulheres,
      criancas,
      porRede,
    };
  }, [membrosFiltrados]);

  const totalFiltrosAtivos = useMemo(() => {
    let count = 0;
    if (busca.trim()) count++;
    if (rede) count++;
    if (bairro) count++;
    if (sexo) count++;
    if (celulaFiltro !== "todas") count++;
    if (batizadoFiltro !== "todos") count++;
    if (cursoSelecionado) count++;
    if (cursoStatus !== "todos") count++;
    return count;
  }, [
    busca,
    rede,
    bairro,
    sexo,
    celulaFiltro,
    batizadoFiltro,
    cursoSelecionado,
    cursoStatus,
  ]);

  function extrairDiaNascimento(dataNasc?: string | null): string {
    if (!dataNasc) return "—";
    if (dataNasc.includes("/")) {
      const dia = dataNasc.split("/")[0]?.trim();
      return dia ? dia.padStart(2, "0") : "—";
    }
    if (dataNasc.includes("-")) {
      const dia = dataNasc.split("-")[2]?.trim();
      return dia ? dia.padStart(2, "0") : "—";
    }
    return "—";
  }

  const aniversariantesDoMes = useMemo(() => {
    return membros
      .filter((m) => extrairMesNascimento(m.data_nascimento) === mesAniversario)
      .sort((a, b) =>
        extrairDiaNascimento(a.data_nascimento).localeCompare(
          extrairDiaNascimento(b.data_nascimento),
        ),
      );
  }, [membros, mesAniversario]);

  function limparFiltros() {
    setBusca("");
    setRede("");
    setSexo("");
    setBairro("");
    setCelulaFiltro("todas");
    setBatizadoFiltro("todos");
    setCursoSelecionado("");
    setCursoStatus("todos");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
        Verificando sessão...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-[#3B5B9E] via-[#5B2C83] to-[#2F144A] p-4">
        <LoginAdminCard />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#1B263B]">
      <header className="bg-[#1B263B] text-white px-4 py-4 shadow">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold">
              Painel Administrativo — Videira São Luís
            </h1>
            <p className="text-xs text-slate-300">
              Logado como: {session.user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium cursor-pointer"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Cards de métricas */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="rounded-lg px-3 py-2 bg-linear-to-r from-[#5B2C83] to-[#3B5B9E] text-white shadow-2xs flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] leading-tight text-purple-100 font-medium">
                Membros cadastrados
              </p>
              <p className="text-lg font-extrabold leading-snug mt-0.5">
                {metricas.total}
              </p>
            </div>
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold shrink-0">
              Total
            </span>
          </div>

          <div className="bg-white rounded-lg px-3 py-2 border border-slate-200 shadow-2xs flex items-center justify-between gap-2">
            <p className="text-xs text-slate-600 font-medium">Rede Kids</p>
            <p className="text-base font-bold text-[#1B263B]">
              {metricas.porRede.kids || 0}
            </p>
          </div>

          <div className="bg-white rounded-lg px-3 py-2 border border-slate-200 shadow-2xs flex items-center justify-between gap-2">
            <p className="text-xs text-slate-600 font-medium">Rede Jovens</p>
            <p className="text-base font-bold text-[#1B263B]">
              {metricas.porRede.jovens || 0}
            </p>
          </div>

          <div className="bg-white rounded-lg px-3 py-2 border border-slate-200 shadow-2xs flex items-center justify-between gap-2">
            <p className="text-xs text-slate-600 font-medium">Rede Adultos</p>
            <p className="text-base font-bold text-[#1B263B]">
              {metricas.porRede.adultos || 0}
            </p>
          </div>
        </section>

        {/* Aniversariantes do mês */}
        <section className="rounded-2xl p-4 sm:p-5 border border-[#5B2C83]/25 bg-linear-to-r from-[#5B2C83]/10 via-[#3B5B9E]/10 to-purple-50 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#5B2C83] text-white text-sm shadow-xs">
                🎂
              </span>
              <div>
                <h2 className="font-bold text-base text-[#2F144A] flex items-baseline gap-2">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#5B2C83] leading-none">
                    {aniversariantesDoMes.length}
                  </span>
                  <span>Aniversariantes do Mês</span>
                </h2>
              </div>
            </div>

            <select
              value={mesAniversario}
              onChange={(e) => setMesAniversario(e.target.value)}
              className="rounded-xl border border-[#5B2C83]/30 bg-white px-3.5 py-2 text-sm font-semibold text-[#2F144A] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#5B2C83]/40"
            >
              {MESES.map((m) => (
                <option key={m.valor} value={m.valor}>
                  {m.nome}
                </option>
              ))}
            </select>
          </div>

          {aniversariantesDoMes.length === 0 ? (
            <p className="text-sm text-[#5B2C83]/80 bg-white/70 rounded-xl px-4 py-3 border border-[#5B2C83]/15">
              Nenhum aniversariante encontrado para o mês selecionado.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {aniversariantesDoMes.map((aniv, idx) => (
                <div
                  key={aniv.id || `${aniv.nome_completo}-${idx}`}
                  className="rounded-xl border border-[#5B2C83]/20 bg-white/95 px-3.5 py-2.5 flex items-center justify-between text-sm shadow-2xs hover:border-[#5B2C83]/45 transition-colors"
                >
                  <span className="font-semibold text-[#1B263B] truncate pr-2">
                    {aniv.nome_completo}
                  </span>
                  <span className="rounded-lg bg-[#5B2C83] px-2.5 py-1 text-xs font-bold text-white shrink-0">
                    {extrairDiaNascimento(aniv.data_nascimento)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Filtros */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setFiltrosAbertos((prev) => !prev)}
              aria-expanded={filtrosAbertos}
              className="flex items-center gap-2 text-left group cursor-pointer"
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-slate-700 text-xs transition-transform duration-200 group-hover:bg-slate-200 ${
                  filtrosAbertos ? "rotate-90" : "rotate-0"
                }`}
              >
                ▸
              </span>
              <h2 className="font-bold text-base text-slate-900">
                Filtros de Membros
              </h2>
              {totalFiltrosAtivos > 0 && (
                <span className="rounded-full bg-[#5B2C83]/10 text-[#5B2C83] px-2.5 py-0.5 text-xs font-semibold">
                  {totalFiltrosAtivos}{" "}
                  {totalFiltrosAtivos === 1 ? "ativo" : "ativos"}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={limparFiltros}
              className="text-xs font-semibold text-[#5B2C83] hover:underline cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>

          {filtrosAbertos && (
            <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Buscar por nome ou celular..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <select
                value={rede}
                onChange={(e) => setRede(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Todas as redes</option>
                <option value="kids">Kids</option>
                <option value="jovens">Jovens</option>
                <option value="adultos">Adultos</option>
              </select>

              <select
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Todos os bairros</option>
                {bairrosUnicos.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={celulaFiltro}
                onChange={(e) => setCelulaFiltro(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="todas">Célula: Todas</option>
                <option value="com_celula">Com célula</option>
                <option value="sem_celula">Sem célula ainda</option>
                {celulasUnicas.map((c) => (
                  <option key={c} value={c}>
                    Célula: {c}
                  </option>
                ))}
              </select>

              <select
                value={batizadoFiltro}
                onChange={(e) => setBatizadoFiltro(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="todos">Batismo: Todos</option>
                <option value="batizados">Batizados</option>
                <option value="nao_batizados">Não batizados</option>
              </select>

              <select
                value={cursoSelecionado}
                onChange={(e) => setCursoSelecionado(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Curso / Encontro...</option>
                {CURSOS_MAP.map((curso) => (
                  <option key={curso.key} value={curso.key}>
                    {curso.label}
                  </option>
                ))}
              </select>

              <select
                value={cursoStatus}
                onChange={(e) =>
                  setCursoStatus(e.target.value as "todos" | "fez" | "nao_fez")
                }
                disabled={!cursoSelecionado}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white disabled:bg-slate-100"
              >
                <option value="todos">Situação no curso: Todos</option>
                <option value="fez">Fez o curso</option>
                <option value="nao_fez">Não fez o curso</option>
              </select>
            </div>
          )}
        </section>

        {/* Lista completa */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-bold text-base">Lista Completa de Membros</h2>
            {loadingMembros && (
              <span className="text-xs text-slate-500">Carregando...</span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="py-3 px-4">Nome</th>
                  <th className="py-3 px-4">Rede</th>
                  <th className="py-3 px-4">Celular</th>
                  <th className="py-3 px-4">Bairro</th>
                  <th className="py-3 px-4">Célula</th>
                  <th className="py-3 px-4">Batizado</th>
                  <th className="py-3 px-4">Cursos / Encontro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {membrosFiltrados.map((m, idx) => {
                  const cursosFeitos = listarCursosConcluidos(m);
                  const hrefDetalhes = m.id
                    ? `/admin/membros/${m.id}`
                    : `/admin/membros?nome=${encodeURIComponent(m.nome_completo)}`;

                  return (
                    <tr
                      key={m.id || `${m.nome_completo}-${idx}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="py-3 px-4 font-semibold">
                        <Link
                          href={hrefDetalhes}
                          title="Ver detalhes e editar membro"
                          className="text-[#5B2C83] hover:text-[#461F66] hover:underline underline-offset-2 transition-colors"
                        >
                          {m.nome_completo}
                        </Link>
                      </td>
                      <td className="py-3 px-4 capitalize">{m.rede}</td>
                      <td className="py-3 px-4 capitalize">{m.celular}</td>
                      <td className="py-3 px-4">{m.bairro || "—"}</td>
                      <td className="py-3 px-4">
                        {m.celula?.trim() ? (
                          m.celula
                        ) : (
                          <span className="text-amber-700 font-medium">
                            Sem célula
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {m.batizado ? "Sim" : "Não"}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {cursosFeitos.length > 0
                          ? cursosFeitos.join(", ")
                          : "Nenhum"}
                      </td>
                    </tr>
                  );
                })}
                {!loadingMembros && membrosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      Nenhum registro corresponde aos filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
