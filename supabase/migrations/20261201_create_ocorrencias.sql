-- Registros sem identificação pessoal. O identificador UUID funciona como protocolo.
create table if not exists public.ocorrencias (
  id uuid primary key default gen_random_uuid(),
  bairro text not null check (char_length(bairro) between 1 and 80),
  descricao text not null check (char_length(descricao) between 20 and 500),
  status text not null default 'Recebido' check (status in ('Recebido', 'Em análise', 'Em atendimento', 'Resolvido')),
  created_at timestamptz not null default now()
);

alter table public.ocorrencias enable row level security;
-- Nenhuma policy para anon/authenticated: apenas a função no servidor com chave secreta acessa.
revoke all on public.ocorrencias from anon, authenticated;
grant select, insert on public.ocorrencias to service_role;
