-- =============================================================================
-- MenuAR — 002_seed_demo.sql  (Lumen Bistro demo / sales data)
--
-- Prerequisite: a demo OWNER auth user must already exist. The easiest way is
-- to sign up once through the app with this email, then run this script:
--
--     email:    demo@menuar.app
--     password: (anything you like)
--
-- This script finds that user, turns their restaurant into "Lumen Bistro"
-- (slug = demo, 30-day trial), and seeds the Artisan Pizza dish plus Tables 1-3.
-- It is idempotent: re-running it will not create duplicates.
--
-- The AR model URLs below are public SAMPLE models so the AR flow works out of
-- the box. Replace them with a real pizza GLB/USDZ for a production demo.
-- =============================================================================

do $$
declare
  v_owner   uuid;
  v_resto   uuid;
  v_cat     uuid;
begin
  -- 1. Locate the demo owner.
  select id into v_owner from auth.users where email = 'demo@menuar.app' limit 1;
  if v_owner is null then
    raise notice 'Demo user demo@menuar.app not found — sign up with that email first, then re-run this script.';
    return;
  end if;

  -- 2. Turn their restaurant into Lumen Bistro (one restaurant per owner).
  update public.restaurants
     set business_name       = 'Lumen Bistro',
         slug                = 'demo',
         suburb              = 'Darwin',
         subscription_status = 'trial',
         trial_ends_at       = now() + interval '30 days'
   where owner_id = v_owner
   returning id into v_resto;

  if v_resto is null then
    raise notice 'No restaurant row for the demo owner — create one by completing signup, then re-run.';
    return;
  end if;

  -- 3. Category: Mains.
  select id into v_cat
    from public.categories
   where restaurant_id = v_resto and name = 'Mains'
   limit 1;
  if v_cat is null then
    insert into public.categories (restaurant_id, name, sort_order)
    values (v_resto, 'Mains', 0)
    returning id into v_cat;
  end if;

  -- 4. Menu item: Artisan Pizza (AR-enabled).
  if not exists (
    select 1 from public.menu_items
     where restaurant_id = v_resto and name = 'Artisan Pizza'
  ) then
    insert into public.menu_items (
      restaurant_id, category_id, name, description, price_aud,
      photo_url, glb_model_url, usdz_model_url,
      ar_enabled, dietary_tags, is_available, sort_order
    ) values (
      v_resto, v_cat, 'Artisan Pizza',
      'Wood-fired sourdough base, San Marzano tomato, fresh mozzarella and basil.',
      24.00,
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
      'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      'https://modelviewer.dev/shared-assets/models/Astronaut.usdz',
      true, array['GF']::text[], true, 0
    );
  end if;

  -- 5. Tables 1-3 with fixed demo codes (QR -> /m/demo/<code>).
  insert into public.tables (restaurant_id, label, code)
  select v_resto, t.label, t.code
    from (values
      ('Table 1', 'DEMOTBL1'),
      ('Table 2', 'DEMOTBL2'),
      ('Table 3', 'DEMOTBL3')
    ) as t(label, code)
   where not exists (
     select 1 from public.tables where code = t.code
   );

  raise notice 'Seeded Lumen Bistro demo (slug=demo). Public menu: /m/demo/DEMOTBL1';
end $$;
