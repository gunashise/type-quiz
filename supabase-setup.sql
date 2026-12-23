create table if not exists public.pokemon_episodes (
  id bigint generated always as identity primary key,
  pokemon text not null check (char_length(pokemon) between 1 and 80),
  body text not null check (char_length(btrim(body)) between 1 and 240),
  created_at timestamptz not null default now()
);

create index if not exists pokemon_episodes_recent_by_pokemon
  on public.pokemon_episodes (pokemon, created_at desc);

alter table public.pokemon_episodes enable row level security;

drop policy if exists "Anyone can read pokemon episodes" on public.pokemon_episodes;
create policy "Anyone can read pokemon episodes"
  on public.pokemon_episodes for select to anon
  using (true);

drop policy if exists "Anyone can post pokemon episodes" on public.pokemon_episodes;
create policy "Anyone can post pokemon episodes"
  on public.pokemon_episodes for insert to anon
  with check (
    char_length(pokemon) between 1 and 80
    and char_length(btrim(body)) between 1 and 240
  );

grant usage on schema public to anon;
revoke all on public.pokemon_episodes from anon;
grant select (id, pokemon, body, created_at) on public.pokemon_episodes to anon;
grant insert (pokemon, body) on public.pokemon_episodes to anon;
