export type User = {
  id: string;
  name: string;
  email: string;
};

export type Genero = {
  id: number;
  nome: string;
};

export type Filme = {
  id: number;
  titulo: string;
  duracao: number;
  classificacaoEtaria: string;
  generoId: number;
  genero?: Genero;
};

export type Sala = {
  id: number;
  numero: string;
  capacidade: number;
};

export type Sessao = {
  id: number;
  data: string;
  valorIngresso: number;
  filmeId: number;
  salaId: number;
  filme?: Filme;
  sala?: Sala;
};

export type LancheCombo = {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
};

export type Ingresso = {
  id: number;
  sessaoId: number;
  tipo: 'INTEIRA' | 'MEIA';
  valorPago: number;
  assento?: string;
  sessao?: Sessao;
  createdAt: string;
};

export type Pedido = {
  id: number;
  ingressoId: number;
  lancheComboId?: number;
  total: number;
  ingresso?: Ingresso;
  lancheCombo?: LancheCombo;
  createdAt: string;
};