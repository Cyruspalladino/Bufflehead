alter table public.equipment
  add column if not exists layout_width integer not null default 100
    check (layout_width between 40 and 2400),
  add column if not exists layout_height integer not null default 60
    check (layout_height between 40 and 1500);

grant select (layout_width, layout_height)
  on public.equipment to anon, authenticated;
grant update (layout_width, layout_height)
  on public.equipment to authenticated;
