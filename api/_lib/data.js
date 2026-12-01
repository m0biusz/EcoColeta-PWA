// Conteúdo fictício para validar a interface. NÃO é calendário oficial de Videira.
export const bairros = [
  { id: 'bairro-exemplo', nome: 'Bairro Exemplo' },
  { id: 'regiao-teste', nome: 'Região Teste' },
  { id: 'setor-demo', nome: 'Setor Demonstração' }
];

export const coletas = [
  { id: 'c1', bairroId: 'bairro-exemplo', tipo: 'Recicláveis', dia: 'Segunda-feira', periodo: 'Manhã' },
  { id: 'c2', bairroId: 'bairro-exemplo', tipo: 'Orgânicos', dia: 'Quinta-feira', periodo: 'Tarde' },
  { id: 'c3', bairroId: 'regiao-teste', tipo: 'Recicláveis', dia: 'Terça-feira', periodo: 'Tarde' },
  { id: 'c4', bairroId: 'setor-demo', tipo: 'Orgânicos', dia: 'Sexta-feira', periodo: 'Manhã' }
];

export const ecopontos = [
  { id: 'p1', nome: 'Ponto ilustrativo A', detalhe: 'Local fictício para demonstração da interface.', materiais: ['Papel', 'Plástico'] },
  { id: 'p2', nome: 'Ponto ilustrativo B', detalhe: 'Endereço real a confirmar antes do uso público.', materiais: ['Vidro', 'Metal'] }
];

export const avisos = [
  { id: 'a1', titulo: 'Ambiente de demonstração', mensagem: 'Os bairros, horários e pontos desta versão são fictícios. Consulte os canais oficiais para informações reais.' }
];
