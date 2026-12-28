-- ============================================================================
-- SEEN 4 clothes (@seenfor.eg) — Isolated Supabase Schema, Storage & RPCs
-- All tables & functions use the `seen_` prefix for zero collisions.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Admin Profiles & Protected Passcode Store
create table if not exists public.seen_admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.seen_admin_secrets (
  key text primary key,
  secret_value text not null,
  updated_at timestamptz not null default now()
);

insert into public.seen_admin_secrets (key, secret_value)
values ('admin_passcode', 'SEEN2026')
on conflict (key) do nothing;

create or replace function public.is_seen_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.seen_admin_profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

create or replace function public.verify_seen_admin(p_passcode text default null)
returns boolean
language plpgsql
security definer
stable
as $$
declare
  v_expected text;
begin
  if public.is_seen_admin() then
    return true;
  end if;
  if p_passcode is null or trim(p_passcode) = '' then
    return false;
  end if;
  select secret_value into v_expected from public.seen_admin_secrets where key = 'admin_passcode';
  return v_expected is not null and trim(p_passcode) = v_expected;
end;
$$;

-- 2. Categories
create table if not exists public.seen_categories (
  id text primary key,
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Products
create table if not exists public.seen_products (
  id text primary key,
  slug text not null unique,
  sku text not null unique,
  name_en text not null,
  name_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  category_id text references public.seen_categories(id) on delete set null,
  price_egp numeric(10,2) not null check (price_egp >= 0),
  sale_price_egp numeric(10,2) check (sale_price_egp is null or sale_price_egp >= 0),
  images jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_new_drop boolean not null default false,
  is_active boolean not null default true,
  fabric_care text not null default '100% Heavyweight Egyptian Cotton — Cold wash inside out.',
  fit_type text not null default 'Oversized Boxy Fit',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_seen_products_slug on public.seen_products(slug);
create index if not exists idx_seen_products_category on public.seen_products(category_id);

-- 4. Product Variants
create table if not exists public.seen_product_variants (
  id text primary key,
  product_id text not null references public.seen_products(id) on delete cascade,
  size text not null check (size in ('S', 'M', 'L', 'XL', 'XXL')),
  color_name text not null,
  color_hex text not null default '#111111',
  stock int not null default 0 check (stock >= 0),
  sku_variant text not null
);

create index if not exists idx_seen_variants_product on public.seen_product_variants(product_id);

-- 5. Coupons
create table if not exists public.seen_coupons (
  id text primary key,
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  min_order_egp numeric(10,2) not null default 0,
  max_uses int,
  used_count int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Shipping Rates (27 Egyptian Governorates)
create table if not exists public.seen_shipping_rates (
  id text primary key,
  governorate_code text not null unique,
  governorate_en text not null,
  governorate_ar text not null,
  fee_egp numeric(10,2) not null default 65,
  estimated_days text not null default '1-2 Days',
  is_active boolean not null default true
);

-- 7. Orders
create table if not exists public.seen_orders (
  id text primary key,
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  governorate_code text not null,
  governorate_name text not null,
  city_area text not null,
  street_address text not null,
  notes text,
  payment_method text not null check (payment_method in ('cod', 'instapay', 'vodafone_cash')),
  payment_receipt_url text,
  subtotal_egp numeric(10,2) not null,
  shipping_egp numeric(10,2) not null default 0,
  discount_egp numeric(10,2) not null default 0,
  coupon_code text,
  total_egp numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  stock_deducted boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_seen_orders_code on public.seen_orders(order_code);
create index if not exists idx_seen_orders_status on public.seen_orders(status);

-- 8. Order Items
create table if not exists public.seen_order_items (
  id text primary key,
  order_id text not null references public.seen_orders(id) on delete cascade,
  product_id text references public.seen_products(id) on delete set null,
  variant_id text references public.seen_product_variants(id) on delete set null,
  product_name text not null,
  size text not null,
  color_name text not null,
  unit_price_egp numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  image_url text not null default ''
);

-- 9. Site Settings
create table if not exists public.seen_site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.seen_admin_profiles enable row level security;
alter table public.seen_admin_secrets enable row level security;
alter table public.seen_categories enable row level security;
alter table public.seen_products enable row level security;
alter table public.seen_product_variants enable row level security;
alter table public.seen_coupons enable row level security;
alter table public.seen_shipping_rates enable row level security;
alter table public.seen_orders enable row level security;
alter table public.seen_order_items enable row level security;
alter table public.seen_site_settings enable row level security;

drop policy if exists "seen_public_read_categories" on public.seen_categories;
create policy "seen_public_read_categories" on public.seen_categories for select using (true);

drop policy if exists "seen_public_read_products" on public.seen_products;
create policy "seen_public_read_products" on public.seen_products for select using (true);

drop policy if exists "seen_public_read_variants" on public.seen_product_variants;
create policy "seen_public_read_variants" on public.seen_product_variants for select using (true);

drop policy if exists "seen_public_read_shipping" on public.seen_shipping_rates;
create policy "seen_public_read_shipping" on public.seen_shipping_rates for select using (true);

drop policy if exists "seen_public_read_coupons" on public.seen_coupons;
create policy "seen_public_read_coupons" on public.seen_coupons for select using (true);

drop policy if exists "seen_public_read_settings" on public.seen_site_settings;
create policy "seen_public_read_settings" on public.seen_site_settings for select using (true);

drop policy if exists "seen_admin_read_profile" on public.seen_admin_profiles;
create policy "seen_admin_read_profile" on public.seen_admin_profiles for select using (auth.uid() = id);

-- ============================================================================
-- STORAGE BUCKET: seen-products (Public CDN for WebP Product & Receipt Uploads)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seen-products', 'seen-products', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true;

drop policy if exists "seen_storage_public_read" on storage.objects;
create policy "seen_storage_public_read" on storage.objects
  for select using (bucket_id = 'seen-products');

drop policy if exists "seen_storage_upload" on storage.objects;
create policy "seen_storage_upload" on storage.objects
  for insert with check (bucket_id = 'seen-products');

drop policy if exists "seen_storage_update" on storage.objects;
create policy "seen_storage_update" on storage.objects
  for update using (bucket_id = 'seen-products');

drop policy if exists "seen_storage_delete" on storage.objects;
create policy "seen_storage_delete" on storage.objects
  for delete using (bucket_id = 'seen-products');

-- ============================================================================
-- ATOMIC STOREFRONT & ADMIN RPCs
-- ============================================================================
create or replace function public.seen_create_order_transaction(
  p_id text,
  p_order_code text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_governorate_code text,
  p_governorate_name text,
  p_city_area text,
  p_street_address text,
  p_notes text,
  p_payment_method text,
  p_payment_receipt_url text,
  p_subtotal_egp numeric,
  p_shipping_egp numeric,
  p_discount_egp numeric,
  p_coupon_code text,
  p_total_egp numeric,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_item jsonb;
  v_variant_id text;
  v_qty int;
begin
  insert into public.seen_orders (
    id, order_code, customer_name, customer_phone, customer_email,
    governorate_code, governorate_name, city_area, street_address, notes,
    payment_method, payment_receipt_url,
    subtotal_egp, shipping_egp, discount_egp, coupon_code, total_egp,
    status, stock_deducted
  ) values (
    p_id, p_order_code, p_customer_name, p_customer_phone, p_customer_email,
    p_governorate_code, p_governorate_name, p_city_area, p_street_address, p_notes,
    p_payment_method, p_payment_receipt_url,
    p_subtotal_egp, p_shipping_egp, p_discount_egp, p_coupon_code, p_total_egp,
    'pending', true
  );

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := nullif(v_item->>'variant_id', '');
    v_qty := (v_item->>'quantity')::int;

    if v_variant_id is not null then
      update public.seen_product_variants
      set stock = greatest(0, stock - v_qty)
      where id = v_variant_id;
    end if;

    insert into public.seen_order_items (
      id, order_id, product_id, variant_id, product_name,
      size, color_name, unit_price_egp, quantity, image_url
    ) values (
      coalesce(v_item->>'id', gen_random_uuid()::text),
      p_id,
      nullif(v_item->>'product_id', ''),
      v_variant_id,
      v_item->>'product_name',
      v_item->>'size',
      v_item->>'color_name',
      (v_item->>'unit_price_egp')::numeric,
      v_qty,
      coalesce(v_item->>'image_url', '')
    );
  end loop;

  if p_coupon_code is not null and p_coupon_code <> '' then
    update public.seen_coupons
    set used_count = used_count + 1
    where upper(code) = upper(p_coupon_code);
  end if;

  return jsonb_build_object('order_id', p_id, 'order_code', p_order_code);
end;
$$;

create or replace function public.seen_track_customer_order(p_order_code text, p_phone text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_order public.seen_orders%rowtype;
  v_items jsonb;
begin
  select * into v_order
  from public.seen_orders
  where upper(order_code) = upper(trim(p_order_code))
    and regexp_replace(customer_phone, '[^0-9]', '', 'g') like '%' || right(regexp_replace(p_phone, '[^0-9]', '', 'g'), 10)
  limit 1;

  if not found then return null; end if;

  select coalesce(jsonb_agg(to_jsonb(oi)), '[]'::jsonb)
  into v_items
  from public.seen_order_items oi
  where oi.order_id = v_order.id;

  return to_jsonb(v_order) || jsonb_build_object('items', v_items);
end;
$$;

create or replace function public.seen_admin_list_orders(p_passcode text default null)
returns jsonb
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then
    raise exception 'Unauthorized';
  end if;

  return coalesce((
    select jsonb_agg(
      to_jsonb(o) || jsonb_build_object(
        'items',
        coalesce((select jsonb_agg(to_jsonb(oi)) from public.seen_order_items oi where oi.order_id = o.id), '[]'::jsonb)
      )
      order by o.created_at desc
    )
    from public.seen_orders o
  ), '[]'::jsonb);
end;
$$;

create or replace function public.seen_admin_update_order_status(
  p_order_id text,
  p_new_status text,
  p_passcode text default null
)
returns void
language plpgsql
security definer
as $$
declare
  v_order public.seen_orders%rowtype;
  v_item record;
begin
  if not public.verify_seen_admin(p_passcode) then
    raise exception 'Unauthorized';
  end if;

  select * into v_order from public.seen_orders where id = p_order_id for update;
  if not found then return; end if;

  if p_new_status = 'cancelled' and v_order.stock_deducted = true then
    for v_item in select variant_id, quantity from public.seen_order_items where order_id = p_order_id loop
      if v_item.variant_id is not null then
        update public.seen_product_variants set stock = stock + v_item.quantity where id = v_item.variant_id;
      end if;
    end loop;
    update public.seen_orders set status = p_new_status, stock_deducted = false, updated_at = now() where id = p_order_id;
  elsif p_new_status <> 'cancelled' and v_order.stock_deducted = false then
    for v_item in select variant_id, quantity from public.seen_order_items where order_id = p_order_id loop
      if v_item.variant_id is not null then
        update public.seen_product_variants set stock = greatest(0, stock - v_item.quantity) where id = v_item.variant_id;
      end if;
    end loop;
    update public.seen_orders set status = p_new_status, stock_deducted = true, updated_at = now() where id = p_order_id;
  else
    update public.seen_orders set status = p_new_status, updated_at = now() where id = p_order_id;
  end if;
end;
$$;

create or replace function public.seen_admin_upsert_product(
  p_product jsonb,
  p_variants jsonb,
  p_passcode text default null
)
returns void
language plpgsql
security definer
as $$
declare
  v_var jsonb;
  v_prod_id text;
begin
  if not public.verify_seen_admin(p_passcode) then
    raise exception 'Unauthorized';
  end if;

  v_prod_id := p_product->>'id';

  insert into public.seen_products (
    id, slug, sku, name_en, name_ar, description_en, description_ar,
    category_id, price_egp, sale_price_egp, images,
    is_featured, is_new_drop, is_active, fabric_care, fit_type, updated_at
  ) values (
    v_prod_id,
    p_product->>'slug',
    p_product->>'sku',
    p_product->>'name_en',
    p_product->>'name_ar',
    coalesce(p_product->>'description_en', ''),
    coalesce(p_product->>'description_ar', ''),
    nullif(p_product->>'category_id', ''),
    (p_product->>'price_egp')::numeric,
    nullif(p_product->>'sale_price_egp', '')::numeric,
    coalesce(p_product->'images', '[]'::jsonb),
    coalesce((p_product->>'is_featured')::boolean, false),
    coalesce((p_product->>'is_new_drop')::boolean, false),
    coalesce((p_product->>'is_active')::boolean, true),
    coalesce(p_product->>'fabric_care', ''),
    coalesce(p_product->>'fit_type', ''),
    now()
  )
  on conflict (id) do update set
    slug = excluded.slug,
    sku = excluded.sku,
    name_en = excluded.name_en,
    name_ar = excluded.name_ar,
    description_en = excluded.description_en,
    description_ar = excluded.description_ar,
    category_id = excluded.category_id,
    price_egp = excluded.price_egp,
    sale_price_egp = excluded.sale_price_egp,
    images = excluded.images,
    is_featured = excluded.is_featured,
    is_new_drop = excluded.is_new_drop,
    is_active = excluded.is_active,
    fabric_care = excluded.fabric_care,
    fit_type = excluded.fit_type,
    updated_at = now();

  delete from public.seen_product_variants where product_id = v_prod_id;

  for v_var in select * from jsonb_array_elements(p_variants) loop
    insert into public.seen_product_variants (
      id, product_id, size, color_name, color_hex, stock, sku_variant
    ) values (
      v_var->>'id',
      v_prod_id,
      v_var->>'size',
      v_var->>'color_name',
      v_var->>'color_hex',
      (v_var->>'stock')::int,
      v_var->>'sku_variant'
    );
  end loop;
end;
$$;

create or replace function public.seen_admin_delete_product(p_product_id text, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  delete from public.seen_products where id = p_product_id;
end;
$$;

create or replace function public.seen_admin_save_settings(p_settings jsonb, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  insert into public.seen_site_settings (key, value, updated_at)
  values ('main', p_settings, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end;
$$;

create or replace function public.seen_admin_upsert_category(p_cat jsonb, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  insert into public.seen_categories (id, slug, name_en, name_ar, description_en, description_ar, image_url, sort_order, is_active)
  values (
    p_cat->>'id', p_cat->>'slug', p_cat->>'name_en', p_cat->>'name_ar',
    coalesce(p_cat->>'description_en',''), coalesce(p_cat->>'description_ar',''),
    coalesce(p_cat->>'image_url',''), coalesce((p_cat->>'sort_order')::int, 0),
    coalesce((p_cat->>'is_active')::boolean, true)
  )
  on conflict (id) do update set
    slug = excluded.slug, name_en = excluded.name_en, name_ar = excluded.name_ar,
    description_en = excluded.description_en, description_ar = excluded.description_ar,
    image_url = excluded.image_url, sort_order = excluded.sort_order, is_active = excluded.is_active;
end;
$$;

create or replace function public.seen_admin_delete_category(p_id text, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  delete from public.seen_categories where id = p_id;
end;
$$;

create or replace function public.seen_admin_upsert_coupon(p_coupon jsonb, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  insert into public.seen_coupons (id, code, discount_type, discount_value, min_order_egp, max_uses, used_count, is_active)
  values (
    p_coupon->>'id', upper(p_coupon->>'code'), p_coupon->>'discount_type',
    (p_coupon->>'discount_value')::numeric, coalesce((p_coupon->>'min_order_egp')::numeric, 0),
    nullif(p_coupon->>'max_uses','')::int, coalesce((p_coupon->>'used_count')::int, 0),
    coalesce((p_coupon->>'is_active')::boolean, true)
  )
  on conflict (id) do update set
    code = excluded.code, discount_type = excluded.discount_type,
    discount_value = excluded.discount_value, min_order_egp = excluded.min_order_egp,
    max_uses = excluded.max_uses, is_active = excluded.is_active;
end;
$$;

create or replace function public.seen_admin_delete_coupon(p_id text, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  delete from public.seen_coupons where id = p_id;
end;
$$;

create or replace function public.seen_admin_update_shipping_rate(p_rate jsonb, p_passcode text default null)
returns void
language plpgsql
security definer
as $$
begin
  if not public.verify_seen_admin(p_passcode) then raise exception 'Unauthorized'; end if;
  update public.seen_shipping_rates
  set fee_egp = (p_rate->>'fee_egp')::numeric,
      estimated_days = coalesce(p_rate->>'estimated_days', estimated_days),
      is_active = coalesce((p_rate->>'is_active')::boolean, is_active)
  where id = p_rate->>'id';
end;
$$;
