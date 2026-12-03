set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001"}', true);
insert into public.lesson_progress (lesson_slug) values ('genai-1-1-1');

do $$
begin
  if (select count(*) from public.lesson_progress where user_id = auth.uid()) <> 1 then
    raise exception 'Conta A não consegue ler a própria conclusão';
  end if;
end
$$;

select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000002"}', true);
do $$
begin
  if exists (select 1 from public.lesson_progress) then
    raise exception 'Conta B pode ler conclusões da conta A';
  end if;

  begin
    insert into public.lesson_progress (user_id, lesson_slug)
    values ('10000000-0000-0000-0000-000000000001', 'genai-1-1-2');
    raise exception 'Conta B pode inserir conclusões como conta A';
  exception when insufficient_privilege then
    null;
  end;
end
$$;

insert into public.lesson_progress (lesson_slug) values ('genai-1-1-1');
insert into public.lesson_progress (user_id, lesson_slug) values (auth.uid(), 'genai-1-1-1')
  on conflict (user_id, lesson_slug) do nothing;

do $$
begin
  if (select count(*) from public.lesson_progress) <> 1 then
    raise exception 'Conta B deve ver somente uma conclusão própria';
  end if;
end
$$;

select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001"}', true);
do $$
begin
  if (select count(*) from public.lesson_progress) <> 1 then
    raise exception 'Conta A pode ler dados da conta B';
  end if;
end
$$;

set local role anon;
select set_config('request.jwt.claims', '{}', true);
do $$
begin
  begin
    perform 1 from public.lesson_progress;
    raise exception 'Sessão anônima pode ler conclusões';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into public.lesson_progress (lesson_slug) values ('genai-1-1-3');
    raise exception 'Sessão anônima pode gravar conclusões';
  exception when insufficient_privilege then
    null;
  end;
end
$$;

rollback;
\echo Políticas RLS verificadas: isolamento entre contas e bloqueio anônimo.
