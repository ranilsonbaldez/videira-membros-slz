export interface MembroAdmin {
  id: string;
  created_at?: string;
  nome_completo: string;
  data_nascimento: string; // formato "dd/mm/aaaa" ou "aaaa-mm-dd"
  sexo: "masculino" | "feminino" | string;
  celular?: string | null;
  rede?: "kids" | "jovens" | "adultos" | string | null;
  ocupacao?: string | null;
  profissao?: string | null;
  bairro?: string | null;
  celula?: string | null;
  batizado?: boolean | null;
  cursos?: string[] | null; // ex.: ["Encontro com Deus", "Escola de Líderes"]
}

export interface FiltrosMembros {
  busca: string;
  rede: string;
  sexo: string;
  bairro: string;
  celulaStatus: "todas" | "com_celula" | "sem_celula";
  celulaEspecifica: string;
  batizadoStatus: "todos" | "batizados" | "nao_batizados";
  cursoNome: string;
  cursoStatus: "todos" | "fez" | "nao_fez";
  mesAniversario: string; // "01".."12" ou ""
}
