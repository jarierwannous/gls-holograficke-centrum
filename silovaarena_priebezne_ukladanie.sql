alter table public.sa_answers add column submitted boolean not null default true, add column draft_revision bigint not null default 0;
CREATE OR REPLACE FUNCTION public.sa_api(p_action text, p_code text DEFAULT ''::text, p_token uuid DEFAULT NULL::uuid, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 r public.sa_rooms%rowtype; task jsonb; ans jsonb; item jsonb; v_avatar jsonb; c text; nm text;
 tasks_ready jsonb:='[]'::jsonb; grading jsonb; host_ok boolean; v_correct boolean:=false; pts integer:=0; board jsonb; mine jsonb;
 a numeric; h numeric; k numeric; ta numeric; th numeric; tk numeric; x1 numeric; x2 numeric; y1 numeric; y2 numeric;
 family text; tf text; n integer; i integer; t timestamptz:=clock_timestamp();
begin
 if p_action not in ('create','teacher_check','my_games','join','profile','state','next','reveal','finish','delete','submit','draft') then raise exception 'Neznamy prikaz.'; end if;
 if octet_length(p_data::text)>20000 then raise exception 'Prilis velke data.'; end if;
 if p_action in ('my_games','teacher_check','create') then
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,true) then
   raise exception 'Prihláste sa bežným účtom Holografického centra.';
  end if;
 end if;
 if p_action='teacher_check' then return jsonb_build_object('allowed',true,'force_schema',2); end if;
 if p_action='my_games' then
  select coalesce(jsonb_agg(z order by z.created desc),'[]'::jsonb) into board from (
   select code,phase,round_no,created,jsonb_array_length(tasks) as total
   from public.sa_rooms where owner_user_id=auth.uid() and created>=now()-interval '7 days'
   order by created desc limit 50
  ) z;
  return jsonb_build_object('games',board);
 end if;
 if p_token is null then raise exception 'Chýba identifikácia hráča.'; end if;
 if p_action='create' then
  delete from public.sa_rooms where created < now()-interval '7 days';
  if jsonb_typeof(p_data->'tasks') is distinct from 'array' then raise exception 'Neplatné zadania.'; end if;
  n:=jsonb_array_length(p_data->'tasks');
  if n<1 or n>20 then raise exception 'Povolených je 1 až 20 kôl.'; end if;
  for item in select value from jsonb_array_elements(p_data->'tasks') loop
   if coalesce(item->>'mode','') not in ('n_easy','n_medium','n_hard','c_easy','c_hard') then raise exception 'Neplatna uroven.'; end if;
   select cat.task into task from public.sa_catalog cat where cat.id=item->>'id';
   if task is null or coalesce((task->>'schema')::int,0)<>2 or task->>'mode' is distinct from item->>'mode' then raise exception 'Neplatne zadanie.'; end if;
   tasks_ready:=tasks_ready||jsonb_build_array(task||jsonb_build_object('mode',item->>'mode'));
  end loop;
  if coalesce((p_data->>'duration')::int,0) not between 20 and 300 then raise exception 'Čas musí byť 20 až 300 sekúnd.'; end if;
  loop
   c:=lpad(floor(random()*1000000)::text,6,'0');
   begin
    insert into public.sa_rooms(code,host,owner_user_id,tasks,duration,speed) values(c,p_token,auth.uid(),tasks_ready,(p_data->>'duration')::int,coalesce((p_data->>'speed')::boolean,false));
    exit;
   exception when unique_violation then end;
  end loop;
  p_code:=c;
 end if;
 select * into r from public.sa_rooms where code=p_code for update;
 if not found or r.created<now()-interval '7 days' then raise exception 'Hra neexistuje alebo už vypršala.'; end if;
 t:=clock_timestamp();
 host_ok:=coalesce(r.owner_user_id=auth.uid() and not coalesce((auth.jwt()->>'is_anonymous')::boolean,true),false);
 if p_action='profile' then
  if r.phase<>'lobby' then raise exception 'Súťaž už začala. Úpravy hráča sú uzavreté.'; end if;
   nm:=trim(p_data->>'name');
   if nm is null or length(nm) not between 1 and 24 then raise exception 'Prezývka musí mať 1 až 24 znakov.'; end if;
   v_avatar:=jsonb_build_object(
    'symbol',case when p_data->'avatar'->>'symbol' in ('pi','sigma','delta','omega','phi','lambda','psi','xi','theta','infinity') then p_data->'avatar'->>'symbol' else 'pi' end,
    'color',case when p_data->'avatar'->>'color' in ('violet','teal','coral','gold','blue','pink') then p_data->'avatar'->>'color' else 'violet' end,
    'accessory',case when p_data->'avatar'->>'accessory' in ('none','crown','headphones','sunglasses','wizard_hat','cape') then p_data->'avatar'->>'accessory' else 'none' end,
    'dance',case when p_data->'avatar'->>'dance' in ('bounce','swing','robot') then p_data->'avatar'->>'dance' else 'bounce' end
   );
  begin
   update public.sa_players set name=nm,avatar=v_avatar where room=p_code and token=p_token;
   if not found then raise exception 'Najprv sa pripojte do hry.'; end if;
  exception when unique_violation then raise exception 'Táto prezývka je už obsadená.'; end;
 end if;
 if p_action='join' then
  if r.phase<>'lobby' and not exists(select 1 from public.sa_players where room=p_code and token=p_token) then raise exception 'Hra už začala. Počkajte na novú hru.'; end if;
  if not exists(select 1 from public.sa_players where room=p_code and token=p_token) then
   if (select count(*) from public.sa_players where room=p_code)>=100 then raise exception 'Hra je plná.'; end if;
   nm:=trim(p_data->>'name');
   if nm is null or length(nm) not between 1 and 24 then raise exception 'Prezývka musí mať 1 až 24 znakov.'; end if;
   v_avatar:=jsonb_build_object(
    'symbol',case when p_data->'avatar'->>'symbol' in ('pi','sigma','delta','omega','phi','lambda','psi','xi','theta','infinity') then p_data->'avatar'->>'symbol' else 'pi' end,
    'color',case when p_data->'avatar'->>'color' in ('violet','teal','coral','gold','blue','pink') then p_data->'avatar'->>'color' else 'violet' end,
    'accessory',case when p_data->'avatar'->>'accessory' in ('none','crown','headphones','sunglasses','wizard_hat','cape') then p_data->'avatar'->>'accessory' else 'none' end,
    'dance',case when p_data->'avatar'->>'dance' in ('bounce','swing','robot') then p_data->'avatar'->>'dance' else 'bounce' end
   );
   begin insert into public.sa_players(room,token,name,avatar) values(p_code,p_token,nm,v_avatar);
   exception when unique_violation then raise exception 'Táto prezývka je už obsadená.'; end;
  end if;
 end if;
 if not host_ok and not exists(select 1 from public.sa_players where room=p_code and token=p_token) then raise exception 'Najprv sa pripojte do hry.'; end if;
 if r.phase='active' and t>=r.deadline then
  update public.sa_rooms set phase='reveal' where code=p_code;
  r.phase:='reveal';
 end if;
 if p_action in ('next','reveal','finish','delete') then
  if not host_ok then raise exception 'Tento krok môže urobiť iba učiteľ.'; end if;
  if p_action='delete' then delete from public.sa_rooms where code=p_code; return '{"deleted":true}'::jsonb; end if;
  if p_action='next' then
   if r.phase not in ('lobby','reveal') then raise exception 'Najprv ukončite kolo.'; end if;
   if r.round_no>=jsonb_array_length(r.tasks) then r.phase:='finished';
   else r.round_no:=r.round_no+1; r.phase:='active'; r.started:=t; r.deadline:=t+make_interval(secs=>r.duration); end if;
  elsif p_action='reveal' then
   if r.phase='active' then r.phase:='reveal'; end if;
  else r.phase:='finished'; end if;
  update public.sa_rooms set phase=r.phase,round_no=r.round_no,started=r.started,deadline=r.deadline where code=p_code;
 end if;
 task:=r.tasks->(r.round_no-1);
 if p_action in ('submit','draft') then
  if host_ok then raise exception 'Učiteľ neodovzdáva odpovede.'; end if;
  if coalesce((p_data->>'round')::int,-1)<>r.round_no then raise exception 'Táto odpoveď patrí inému kolu.'; end if;
  if r.phase='active' and not exists(select 1 from public.sa_answers where room=p_code and token=p_token and round_no=r.round_no and submitted) then
   ans:=p_data->'answer';
   if p_action='draft' and ans->'forces'='[]'::jsonb and ans->'none'='false'::jsonb then
    v_correct:=false;pts:=0;
   else
    grading:=public.sa_grade(ans,task);
    v_correct:=(grading->>'correct')::boolean;
    pts:=(grading->>'points')::int;
   end if;
   if p_action='submit' and v_correct and r.speed then pts:=pts+floor(100*greatest(0,least(1,extract(epoch from r.deadline-t)/r.duration)))::integer; end if;
   insert into public.sa_answers as saved(room,token,round_no,answer,points,correct,submitted,draft_revision)
   values(p_code,p_token,r.round_no,ans,pts,v_correct,p_action='submit',coalesce((p_data->>'revision')::bigint,0))
   on conflict(room,token,round_no) do update set answer=excluded.answer,points=excluded.points,correct=excluded.correct,submitted=excluded.submitted,draft_revision=excluded.draft_revision
   where not saved.submitted and (excluded.submitted or excluded.draft_revision>saved.draft_revision);
  end if;
  if p_action='draft' then
   return jsonb_build_object('saved',r.phase='active' and exists(select 1 from public.sa_answers where room=p_code and token=p_token and round_no=r.round_no and not submitted and draft_revision=(p_data->>'revision')::bigint));
  end if;
 end if;
 -- Posledná odpoveď uzavrie kolo v tej istej transakcii.
 -- Zámok sa_rooms FOR UPDATE vyššie serializuje súbežné odovzdania.
 -- Počítajú sa iba hráči tejto hry a odpovede aktuálneho kola.
 if r.phase='active'
    and exists(select 1 from public.sa_players as gp where gp.room=p_code)
    and not exists(
     select 1 from public.sa_players as gp
     where gp.room=p_code and not exists(
      select 1 from public.sa_answers as ga
      where ga.room=gp.room and ga.token=gp.token and ga.round_no=r.round_no and ga.submitted
     )
    ) then
  update public.sa_rooms set phase='reveal' where code=p_code;
  r.phase:='reveal';
 end if;
 select coalesce(jsonb_agg(z order by z.score desc,z.name),'[]'::jsonb) into board from (
  select p.name,p.avatar,coalesce(sum(a.points) filter(where a.round_no<r.round_no or r.phase in ('reveal','finished')),0)::int as score,
   exists(select 1 from public.sa_answers b where b.room=p_code and b.token=p.token and b.round_no=r.round_no and b.submitted) as submitted
  from public.sa_players p left join public.sa_answers a on a.room=p.room and a.token=p.token where p.room=p_code group by p.name,p.token,p.avatar
 ) z;
 select jsonb_build_object('answer',result.answer,'submitted',result.submitted,'points',case when r.phase in ('reveal','finished') then result.points else null end,'correct',case when r.phase in ('reveal','finished') then result.correct else null end) into mine from public.sa_answers as result where result.room=p_code and result.token=p_token and result.round_no=r.round_no and (result.submitted or r.phase in ('reveal','finished'));
 return jsonb_build_object('code',p_code,'host',host_ok,'phase',r.phase,'round',r.round_no,'total',jsonb_array_length(r.tasks),'duration',r.duration,'speed',r.speed,'deadline',r.deadline,'now',clock_timestamp(),
 'task',case when r.round_no>0 then task-'forces'-'explanation' else null end,
 'solution',case when r.round_no>0 and r.phase in ('reveal','finished') then task else null end,'board',board,'mine',mine,'draft',(select jsonb_build_object('answer',a.answer,'revision',a.draft_revision) from public.sa_answers a where a.room=p_code and a.token=p_token and a.round_no=r.round_no and not a.submitted and r.phase='active'),'self',(select jsonb_build_object('name',p.name,'avatar',p.avatar) from public.sa_players p where p.room=p_code and p.token=p_token));
end $function$
;
