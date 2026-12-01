export type Bairro = { id: string; nome: string };
export type Coleta = { id: string; bairroId: string; tipo: string; dia: string; periodo: string };
export type Ponto = { id: string; nome: string; detalhe: string; materiais: string[] };
export type Aviso = { id: string; titulo: string; mensagem: string };
export type Ocorrencia = { id: string; bairro: string; descricao: string; status: string; created_at: string };
export type Secao = 'inicio' | 'coletas' | 'pontos' | 'ocorrencias';
