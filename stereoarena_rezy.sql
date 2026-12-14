-- Rozšírenie existujúcej Stereo arény o rezy kocky.
DO $upgrade$
DECLARE body text;
BEGIN
 body:=pg_get_functiondef('stereo_private.stereo_grade(jsonb,jsonb)'::regprocedure);
 IF position($new$ if kind=8 then
  if nr not between 3 and 12 then raise exception 'Vyber aspoň tri rôzne body obvodu.'; end if;
  for item in select value from jsonb_array_elements(ans) loop
   if jsonb_typeof(item)<>'number' or item::text !~ '^[0-9]{1,2}$' or (item::text)::int>=36 or seen @> jsonb_build_array(item) then
    raise exception 'Neplatný bod rezu.';
   end if;
   seen:=seen||jsonb_build_array(item);
  end loop;
  if nr=jsonb_array_length(allowed) then
   select exists (
    select 1 from generate_series(0,nr-1) as starts(s)
    cross join (values (-1),(1)) as directions(d)
    where not exists (select 1 from generate_series(0,nr-1) as positions(i)
      where (ans->i) is distinct from (allowed->((s+d*i+nr)%nr)))
   ) into ok;
  end if;
  return jsonb_build_object('correct',ok,'points',case when ok then 100 else 0 end);
 end if;
 if kind=1 then$new$ in body)=0 THEN
  IF position($old$ if kind=1 then$old$ in body)=0 THEN RAISE EXCEPTION 'Neznáma verzia funkcie stereo_private.stereo_grade(jsonb,jsonb)'; END IF;
  body:=replace(body,$old$ if kind=1 then$old$,$new$ if kind=8 then
  if nr not between 3 and 12 then raise exception 'Vyber aspoň tri rôzne body obvodu.'; end if;
  for item in select value from jsonb_array_elements(ans) loop
   if jsonb_typeof(item)<>'number' or item::text !~ '^[0-9]{1,2}$' or (item::text)::int>=36 or seen @> jsonb_build_array(item) then
    raise exception 'Neplatný bod rezu.';
   end if;
   seen:=seen||jsonb_build_array(item);
  end loop;
  if nr=jsonb_array_length(allowed) then
   select exists (
    select 1 from generate_series(0,nr-1) as starts(s)
    cross join (values (-1),(1)) as directions(d)
    where not exists (select 1 from generate_series(0,nr-1) as positions(i)
      where (ans->i) is distinct from (allowed->((s+d*i+nr)%nr)))
   ) into ok;
  end if;
  return jsonb_build_object('correct',ok,'points',case when ok then 100 else 0 end);
 end if;
 if kind=1 then$new$);
 END IF;
 EXECUTE body;
 body:=pg_get_functiondef('stereo_private.stereo_api(text,text,uuid,jsonb)'::regprocedure);
 IF position($new$not between 0 and 8
      or coalesce((item->'q'->>'f')$new$ in body)=0 THEN
  IF position($old$not between 0 and 6
      or coalesce((item->'q'->>'f')$old$ in body)=0 THEN RAISE EXCEPTION 'Neznáma verzia funkcie stereo_private.stereo_api(text,text,uuid,jsonb)'; END IF;
  body:=replace(body,$old$not between 0 and 6
      or coalesce((item->'q'->>'f')$old$,$new$not between 0 and 8
      or coalesce((item->'q'->>'f')$new$);
 END IF;
 IF position($new$   if (item->'q'->>'type')::int in (7,8) then
    if item->'q'->>'topic' is distinct from 'cuts'
       or coalesce((item->'q'->>'level')::int,-1) not between 0 and 2
       or jsonb_typeof(item->'q'->'marked') is distinct from 'array'
       or jsonb_typeof(item->'correct') is distinct from 'array'
       or item->'correct' is distinct from item->'solution'->'correct' then
      raise exception 'Neplatné zadanie rezu.';
    end if;
    if (item->'q'->>'type')::int=8 then
     if jsonb_array_length(item->'correct') not between 3 and 6 or (item->>'count')::int is distinct from 36 then raise exception 'Neplatný obvod.'; end if;
    elsif jsonb_array_length(item->'correct')<>1 or coalesce((item->>'count')::int,0) not between 2 and 4 then raise exception 'Neplatné možnosti rezu.'; end if;
   elsif (item->'q'->>'type')::int=1 then$new$ in body)=0 THEN
  IF position($old$   if (item->'q'->>'type')::int=1 then$old$ in body)=0 THEN RAISE EXCEPTION 'Neznáma verzia funkcie stereo_private.stereo_api(text,text,uuid,jsonb)'; END IF;
  body:=replace(body,$old$   if (item->'q'->>'type')::int=1 then$old$,$new$   if (item->'q'->>'type')::int in (7,8) then
    if item->'q'->>'topic' is distinct from 'cuts'
       or coalesce((item->'q'->>'level')::int,-1) not between 0 and 2
       or jsonb_typeof(item->'q'->'marked') is distinct from 'array'
       or jsonb_typeof(item->'correct') is distinct from 'array'
       or item->'correct' is distinct from item->'solution'->'correct' then
      raise exception 'Neplatné zadanie rezu.';
    end if;
    if (item->'q'->>'type')::int=8 then
     if jsonb_array_length(item->'correct') not between 3 and 6 or (item->>'count')::int is distinct from 36 then raise exception 'Neplatný obvod.'; end if;
    elsif jsonb_array_length(item->'correct')<>1 or coalesce((item->>'count')::int,0) not between 2 and 4 then raise exception 'Neplatné možnosti rezu.'; end if;
   elsif (item->'q'->>'type')::int=1 then$new$);
 END IF;
 EXECUTE body;
END;
$upgrade$;
