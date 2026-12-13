create extension if not exists vector with schema extensions;

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text,
  price text,
  specs text,
  description text,
  features jsonb default '[]'::jsonb,
  applications jsonb default '[]'::jsonb,
  url text,
  image text,
  updated_at timestamptz not null default now()
);

create table if not exists public.rag_chunks (
  id bigint generated always as identity primary key,
  text text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding extensions.vector(768)
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  email text,
  requirement text,
  product_name text,
  created_at timestamptz not null default now()
);

create index if not exists rag_chunks_embedding_idx
  on public.rag_chunks
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.products enable row level security;
alter table public.rag_chunks enable row level security;
alter table public.leads enable row level security;

create or replace function public.match_chunks(
  query_embedding extensions.vector(768),
  match_count int default 4
)
returns table (
  id bigint,
  text text,
  metadata jsonb,
  similarity float
)
language sql
stable
as $$
  select
    rag_chunks.id,
    rag_chunks.text,
    rag_chunks.metadata,
    1 - (rag_chunks.embedding <=> query_embedding) as similarity
  from public.rag_chunks
  where rag_chunks.embedding is not null
  order by rag_chunks.embedding <=> query_embedding
  limit greatest(match_count, 1);
$$;

revoke all on function public.match_chunks(extensions.vector, int) from public;
grant execute on function public.match_chunks(extensions.vector, int) to service_role;
