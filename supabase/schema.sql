-- Rode uma vez no SQL Editor do Supabase
create table jogadores (
  id uuid primary key default gen_random_uuid(),
  nome text not null, posicao text not null default 'Ala', foto_url text
);
create table jogos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, aberto boolean not null default true,
  criado_em timestamptz not null default now()
);
create table votos (
  jogo_id uuid not null references jogos on delete cascade,
  jogador_id uuid not null references jogadores on delete cascade,
  votante text not null,
  ball int not null check (ball between 0 and 5),
  reb int not null check (reb between 0 and 5),
  def int not null check (def between 0 and 5),
  sho int not null check (sho between 0 and 5),
  pas int not null check (pas between 0 and 5),
  sta int not null check (sta between 0 and 5),
  primary key (jogo_id, jogador_id, votante)
);
create table admins (user_id uuid primary key references auth.users on delete cascade);

create function is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

alter table jogadores enable row level security;
alter table jogos enable row level security;
alter table votos enable row level security;
alter table admins enable row level security;

create policy ler on jogadores for select using (true);
create policy gerir on jogadores for all to authenticated using (is_admin()) with check (is_admin());
create policy gerir on jogos for all to authenticated using (is_admin()) with check (is_admin());

-- Público vê só as médias, nunca quem deu cada nota
create view ranking as
select j.id, j.nome, j.posicao, j.foto_url, count(v.jogador_id)::int votos,
  avg(v.ball) ball, avg(v.reb) reb, avg(v.def) def, avg(v.sho) sho, avg(v.pas) pas, avg(v.sta) sta
from jogadores j left join votos v on v.jogador_id = j.id
group by j.id;

create function info_jogo(p_jogo uuid) returns table (titulo text, aberto boolean)
language sql stable security definer set search_path = public
as $$ select titulo, aberto from jogos where id = p_jogo $$;

create function votar(p_jogo uuid, p_nome text, p_votos jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from jogos where id = p_jogo and aberto) then
    raise exception 'Votação encerrada';
  end if;
  if length(trim(p_nome)) not between 3 and 40 then
    raise exception 'Nome inválido';
  end if;
  insert into votos
  select p_jogo, x.jogador_id, lower(trim(p_nome)), x.ball, x.reb, x.def, x.sho, x.pas, x.sta
  from jsonb_to_recordset(p_votos)
    as x(jogador_id uuid, ball int, reb int, def int, sho int, pas int, sta int);
end $$;

grant select on jogadores, ranking to anon, authenticated;
grant insert, update, delete on jogadores to authenticated;
grant select, insert, update, delete on jogos to authenticated;
grant execute on function info_jogo, votar to anon, authenticated;

insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);
create policy admin_fotos on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and is_admin());
