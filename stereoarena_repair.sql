create table if not exists stereo_private.cut_drafts (
 room text not null, token uuid not null, round_no integer not null,
 revision bigint not null, answer jsonb not null, points int not null, correct boolean not null,
 primary key(room,token,round_no),
 foreign key(room,token) references public.stereo_players(room,token) on delete cascade
);
revoke all on stereo_private.cut_drafts from public,anon,authenticated;

create or replace function stereo_private.cut_credit(ans jsonb, task jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare
 q jsonb:=task->'q'; truth jsonb:=task->'correct'; poly jsonb:=q->'repair';
 level int:=(q->>'level')::int; n int:=jsonb_array_length(truth); k int:=jsonb_array_length(ans);
 i int; e int; v int; a int; b int; missing int; offst int; sides int; hits int:=0; links int:=0; pts int:=0;
begin
 if jsonb_typeof(ans) is distinct from 'array' or k>12 or exists(
  select 1 from jsonb_array_elements(ans) val where jsonb_typeof(val)<>'number' or val::text !~ '^[0-9]{1,2}$' or val::text::int>35
 ) then raise exception 'Neplatný postup rezu.'; end if;
 if poly is not null then
  if k>(case when level=2 then 3 else 2 end) then raise exception 'Príliš veľa krokov.'; end if;
  if level>0 then
   for i in 0..least(k-1,case when level=1 then 1 else 0 end) loop
    e:=(ans->>i)::int;
    if e>=jsonb_array_length(poly) or (i=1 and abs(e-(ans->>0)::int) in (0,1,jsonb_array_length(poly)-1)) then raise exception 'Neplatná spojnica.'; end if;
    a:=(poly->>e)::int;b:=(poly->>((e+1)%jsonb_array_length(poly)))::int;
    if not exists(select 1 from generate_series(0,n-1) j where
     (truth->>j)::int in (a,b) and (truth->>((j+1)%n))::int in (a,b)) then hits:=hits+1;end if;
   end loop;
  end if;
  if level=1 then pts:=case hits when 2 then 100 when 1 then 40 else 0 end;
  else
   select x::text::int into missing from jsonb_array_elements(truth) x where not poly @> jsonb_build_array(x) limit 1;
   offst:=case when level=2 then 1 else 0 end;
   e:=(ans->>offst)::int;v:=(ans->>(offst+1))::int;
   if e>=12 or (v is not null and v/3<>e) then raise exception 'Neplatná poloha bodu.';end if;
   pts:=30*hits;
   if e=missing/3 then pts:=pts+case when level=2 then 30 else 40 end;
    if v=missing then pts:=pts+case when level=2 then 40 else 60 end; end if;
   end if;
  end if;
 else
  if (select count(distinct value) from jsonb_array_elements(ans))<>k then raise exception 'Opakovaný bod.'; end if;
  select count(*) into hits from jsonb_array_elements(ans) x where truth @> jsonb_build_array(x);
  sides:=case when k=n then k else greatest(0,k-1) end;
  for i in 0..sides-1 loop
   a:=(ans->>i)::int;b:=(ans->>((i+1)%k))::int;
   if exists(select 1 from generate_series(0,n-1) j where (truth->>j)::int in (a,b) and (truth->>((j+1)%n))::int in (a,b)) then links:=links+1; end if;
  end loop;
  pts:=least(100,round((40.0*greatest(0,2*hits-k)+60.0*greatest(0,2*links-sides))/n)::int);
 end if;
 return jsonb_build_object('correct',pts=100,'points',pts);
end $$;
revoke all on function stereo_private.cut_credit(jsonb,jsonb) from public,anon,authenticated;

create or replace function stereo_private.finish_cut_drafts() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.stereo_answers(room,token,round_no,answer,points,correct)
 select room,token,round_no,answer,points,correct from stereo_private.cut_drafts
 where room=old.code and round_no=old.round_no and answer<>'[]'::jsonb
 on conflict (room,token,round_no) do nothing;
 delete from stereo_private.cut_drafts where room=old.code and round_no=old.round_no;
 return new;
end $$;
revoke all on function stereo_private.finish_cut_drafts() from public,anon,authenticated;
drop trigger if exists finish_cut_drafts on public.stereo_rooms;
create trigger finish_cut_drafts after update of phase on public.stereo_rooms for each row
when(old.phase='active' and new.phase in ('reveal','finished')) execute function stereo_private.finish_cut_drafts();

do $patch$
declare body text; anchor text;
begin
 body:=pg_get_functiondef('stereo_private.stereo_grade(jsonb,jsonb)'::regprocedure);
 if position('stereo_private.cut_credit' in body)=0 then
  anchor:=' if kind=8 then';
  if position(anchor in body)=0 or position(' if kind=1 then' in body)=0 then raise exception 'Neznáma verzia hodnotenia';end if;
  body:=substring(body from 1 for position(anchor in body)-1)||' if kind=8 then return stereo_private.cut_credit(ans,task); end if;'||chr(10)||substring(body from position(' if kind=1 then' in body));
  execute body;
 end if;
 body:=pg_get_functiondef('stereo_private.stereo_api(text,text,uuid,jsonb)'::regprocedure);
 if position('cut_progress' in body)=0 then
  anchor:=$a$ if r.phase='active' and t>=r.deadline then$a$;
  if position(anchor in body)=0 or position($a$'delete','submit') then$a$ in body)=0 then raise exception 'Neznáma verzia súťaže';end if;
  body:=replace(body,$a$'delete','submit') then$a$,$a$'delete','submit','cut_progress') then$a$);
  body:=replace(body,anchor,$b$
 if p_action='cut_progress' then
  if host_ok then raise exception 'Učiteľ neodovzdáva odpovede.';end if;
  if r.phase<>'active' or t>=r.deadline or (p_data->>'round')::int is distinct from r.round_no or
     exists(select 1 from public.stereo_answers where room=p_code and token=p_token and round_no=r.round_no)
     then return '{"saved":false}'::jsonb;end if;
  task:=r.tasks->(r.round_no-1);
  if task->'q'->>'type' is distinct from '8' or coalesce(p_data->>'revision','') !~ '^[0-9]{1,16}$' then raise exception 'Neplatný postup.'; end if;
  ans:=p_data->'answer';grading:=stereo_private.cut_credit(ans,task);
  insert into stereo_private.cut_drafts as d(room,token,round_no,revision,answer,points,correct)
  values(p_code,p_token,r.round_no,(p_data->>'revision')::bigint,ans,(grading->>'points')::int,(grading->>'correct')::boolean)
  on conflict(room,token,round_no) do update set revision=excluded.revision,answer=excluded.answer,points=excluded.points,correct=excluded.correct
  where d.revision<excluded.revision;
  return '{"saved":true}'::jsonb;
 end if;
$b$||anchor);
  execute body;
 end if;
end $patch$;
