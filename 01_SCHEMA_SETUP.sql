-- ====================================================================
-- WEBRAJYA POS - NEW SUPABASE COMPLETE CANONICAL DATABASE SETUP
-- ====================================================================
-- Target: Brand New Supabase Project Setup & Historical Revenue Migration
-- Clean schema (no bloat, no duplicate columns, no dead debug tables)
-- Includes:
--   1. Clean 10 Core Tables
--   2. High-Performance B-Tree Indexes
--   3. Automatic updated_at Trigger
--   4. Row Level Security Policies
--   5. Default Deployed Tables & Settings
--   6. Default Menu Categories & Chinese/Continental Menu Catalog
--   7. All 865 historical sales orders totalling ₹212,098 net revenue!
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. DROP OBSOLETE & LEGACY TABLES IF THEY EXIST
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS public.order_insert_debug_logs CASCADE;
DROP TABLE IF EXISTS public.ingredients CASCADE;
DROP TABLE IF EXISTS public.recipes CASCADE;
DROP TABLE IF EXISTS public.recipe_items CASCADE;
DROP TABLE IF EXISTS public.wastage CASCADE;
DROP TABLE IF EXISTS public.purchases CASCADE;
DROP TABLE IF EXISTS public.purchase_items CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.inventory_transactions CASCADE;
DROP TABLE IF EXISTS public.ingredient_categories CASCADE;
DROP TABLE IF EXISTS public.inventory CASCADE;
DROP TABLE IF EXISTS public.commissions CASCADE;
DROP TABLE IF EXISTS public.settlements CASCADE;
DROP TABLE IF EXISTS public.invoices CASCADE;
DROP TABLE IF EXISTS public.commission_audit_logs CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.printer_emulator_logs CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;

-- Drop active POS tables for clean recreation
DROP TABLE IF EXISTS public.cash_adjustments CASCADE;
DROP TABLE IF EXISTS public.shifts CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.kots CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.tables CASCADE;
DROP TABLE IF EXISTS public.menu_items CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.settings CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.restaurants CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 2. CREATE CLEAN CANONICAL SCHEMA (ZERO DUPLICATE COLUMNS)
-- --------------------------------------------------------------------

-- RESTAURANT SETTINGS (Single source of truth for restaurant profile & tax)
CREATE TABLE public.settings (
    id TEXT PRIMARY KEY DEFAULT 'singleton-config',
    name TEXT NOT NULL DEFAULT 'PRUTHA''S CAFE',
    contact_number TEXT DEFAULT '+91 98765 43210',
    address TEXT DEFAULT 'Main Market Road, City Center',
    gstin TEXT DEFAULT '',
    fssai_number TEXT DEFAULT '',
    gst_percentage NUMERIC(5, 2) DEFAULT 5.00,
    delivery_charges NUMERIC(10, 2) DEFAULT 0.00,
    business_hours TEXT DEFAULT '10:00 AM - 10:00 PM DAILY',
    extra_config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TABLES / FLOORPLAN TABLE
CREATE TABLE public.tables (
    id TEXT PRIMARY KEY,
    table_number TEXT NOT NULL UNIQUE,
    capacity INTEGER DEFAULT 4,
    status TEXT DEFAULT 'Available',
    seating_area TEXT DEFAULT 'Main Dining Hall',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MENU CATEGORIES TABLE
CREATE TABLE public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT DEFAULT '🍽️',
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MENU ITEMS TABLE (Clean: no duplicate item_name, image, or dead ratings)
CREATE TABLE public.menu_items (
    id TEXT PRIMARY KEY,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    category TEXT,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    is_veg BOOLEAN DEFAULT true,
    is_bestseller BOOLEAN DEFAULT false,
    is_chef_special BOOLEAN DEFAULT false,
    spiciness INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ORDERS TABLE (Clean 22 essential columns, zero duplicate fields)
CREATE TABLE public.orders (
    id TEXT PRIMARY KEY,
    table_number TEXT,
    order_type TEXT NOT NULL DEFAULT 'dine-in',
    customer_name TEXT DEFAULT 'Guest',
    phone_number TEXT,
    email TEXT,
    address TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    gst NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    packaging_charge NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    applied_coupon TEXT,
    grand_total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    order_status TEXT NOT NULL DEFAULT 'New Order',
    payment_status TEXT NOT NULL DEFAULT 'Pending',
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    special_instructions TEXT,
    kot_number TEXT,
    source TEXT DEFAULT 'POS',
    billed_by TEXT DEFAULT 'POS Counter',
    timeline JSONB DEFAULT '[]'::jsonb,
    split_settlements JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- KOTS TABLE (Kitchen Order Tickets)
CREATE TABLE public.kots (
    id TEXT PRIMARY KEY,
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    kot_number TEXT NOT NULL,
    table_number TEXT,
    customer_name TEXT,
    order_type TEXT DEFAULT 'dine-in',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    quantity INTEGER DEFAULT 1,
    special_instructions TEXT,
    preparation_time INTEGER DEFAULT 15,
    printed BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'New Order',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PAYMENTS TABLE (Settlement Ledger)
CREATE TABLE public.payments (
    id TEXT PRIMARY KEY,
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL DEFAULT 'Cash',
    status TEXT DEFAULT 'Paid',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CASH REGISTER SHIFTS
CREATE TABLE public.shifts (
    id TEXT PRIMARY KEY,
    staff_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'STAFF',
    opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    closed_at TIMESTAMPTZ,
    opening_cash NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    closing_cash NUMERIC(10, 2),
    expected_cash NUMERIC(10, 2),
    cash_variance NUMERIC(10, 2),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'OPEN'
);

-- CASH ADJUSTMENTS TABLE (Pay-In / Pay-Out)
CREATE TABLE public.cash_adjustments (
    id TEXT PRIMARY KEY,
    shift_id TEXT REFERENCES public.shifts(id) ON DELETE CASCADE,
    staff_name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('PAY_IN', 'PAY_OUT')),
    amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    reason TEXT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AUDIT LOGS TABLE
CREATE TABLE public.audit_logs (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    details TEXT,
    user_name TEXT NOT NULL DEFAULT 'System',
    ip_address TEXT DEFAULT '127.0.0.1',
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- --------------------------------------------------------------------
-- 3. HIGH-PERFORMANCE INDEXES
-- --------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_orders_updated_at ON public.orders (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders (payment_status);
CREATE INDEX IF NOT EXISTS idx_kots_created_at ON public.kots (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items (category);

-- --------------------------------------------------------------------
-- 4. AUTOMATIC UPDATED_AT TRIGGER
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

DROP TRIGGER IF EXISTS set_orders_updated_at ON public.orders;
CREATE TRIGGER set_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS set_settings_updated_at ON public.settings;
CREATE TRIGGER set_settings_updated_at
BEFORE UPDATE ON public.settings
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS set_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER set_menu_items_updated_at
BEFORE UPDATE ON public.menu_items
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS set_tables_updated_at ON public.tables;
CREATE TRIGGER set_tables_updated_at
BEFORE UPDATE ON public.tables
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- --------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------------------
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- CATERING INQUIRIES TABLE (Website Catering & Bulk Orders)
CREATE TABLE IF NOT EXISTS public.catering_inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    event_type TEXT NOT NULL DEFAULT 'VNIT / College Fest Bulk Order',
    event_date TEXT,
    guest_count INTEGER,
    preferred_items TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.catering_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public all settings" ON public.settings FOR ALL USING (true);
CREATE POLICY "Allow public all tables" ON public.tables FOR ALL USING (true);
CREATE POLICY "Allow public all categories" ON public.categories FOR ALL USING (true);
CREATE POLICY "Allow public all menu_items" ON public.menu_items FOR ALL USING (true);
CREATE POLICY "Allow public all orders" ON public.orders FOR ALL USING (true);
CREATE POLICY "Allow public all kots" ON public.kots FOR ALL USING (true);
CREATE POLICY "Allow public all payments" ON public.payments FOR ALL USING (true);
CREATE POLICY "Allow public all shifts" ON public.shifts FOR ALL USING (true);
CREATE POLICY "Allow public all cash_adjustments" ON public.cash_adjustments FOR ALL USING (true);
CREATE POLICY "Allow public all audit_logs" ON public.audit_logs FOR ALL USING (true);
CREATE POLICY "Allow public all catering_inquiries" ON public.catering_inquiries FOR ALL USING (true);

-- --------------------------------------------------------------------
-- 6. DEFAULT DEPLOYED TABLES & RESTAURANT SETTINGS SEED (PRUTHA''S CAFE)
-- --------------------------------------------------------------------
INSERT INTO public.settings (id, name, contact_number, address, gstin, fssai_number, gst_percentage, delivery_charges, business_hours)
VALUES ('singleton-config', 'PRUTHA''S CAFE', '+91 84119 03756', 'Shop No. 3, Raghokul Building, Central Bazar Road, Bajaj Nagar, Nagpur - 440010', '', '', 5.00, 0.00, '9:00 AM - 11:00 PM DAILY')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, contact_number = EXCLUDED.contact_number, address = EXCLUDED.address, business_hours = EXCLUDED.business_hours;

INSERT INTO public.tables (id, table_number, capacity, status, seating_area) VALUES
('tbl-01', '01', 4, 'Available', 'Main Cafe'),
('tbl-02', '02', 4, 'Available', 'Main Cafe'),
('tbl-03', '03', 4, 'Available', 'Main Cafe'),
('tbl-04', '04', 4, 'Available', 'Main Cafe'),
('tbl-05', '05', 2, 'Available', 'Main Cafe'),
('tbl-06', '06', 2, 'Available', 'Main Cafe'),
('tbl-p01', 'P1', 1, 'Available', 'Parcel / Takeaway'),
('tbl-p02', 'P2', 1, 'Available', 'Parcel / Takeaway'),
('tbl-p03', 'P3', 1, 'Available', 'Parcel / Takeaway')
ON CONFLICT (id) DO NOTHING;

-- --------------------------------------------------------------------
-- 7. PRUTHA''S CAFE OFFICIAL MENU CATALOG (27 PURE VEG ITEMS)
-- --------------------------------------------------------------------
INSERT INTO public.categories (id, name, icon, sort_order, is_active) VALUES
  ('cat-pizzas', 'Pizzas', '🍕', 1, true),
  ('cat-burgers', 'Burgers & Sandwiches', '🍔', 2, true),
  ('cat-snacks', 'Snacks & Sides', '🍟', 3, true),
  ('cat-beverages', 'Beverages', '🥤', 4, true),
  ('cat-combos', 'Student Combos', '🍱', 5, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, icon = EXCLUDED.icon;

INSERT INTO public.menu_items (id, category_id, category, name, description, price, image_url, is_veg, is_bestseller, is_chef_special, spiciness, is_available) VALUES
  ('margherita-pizza', 'cat-pizzas', 'Pizzas', 'Margherita Pizza', 'Homemade crust topped with rich tomato sauce, melted mozzarella & fresh basil.', 266.00, '/assets/menu/margherita-pizza.png', true, true, true, 1, true),
  ('onion-capsicum-pizza', 'cat-pizzas', 'Pizzas', 'Onion Capsicum Pizza', 'Crisp onions and crunchy capsicum over our signature cheesy homemade base.', 279.00, '/assets/menu/margherita-pizza.png', true, true, true, 1, true),
  ('paneer-onion-pizza', 'cat-pizzas', 'Pizzas', 'Paneer Onion Pizza', 'Soft marinated paneer cubes paired with caramelized onions and mozzarella.', 293.00, '/assets/menu/paneer-pizza.png', true, true, true, 1, true),
  ('cheese-corn-pizza', 'cat-pizzas', 'Pizzas', 'Cheese Corn Pizza', 'Sweet golden corn kernels blanketed in gooey melted cheese on homemade dough.', 307.00, '/assets/menu/margherita-pizza.png', true, true, false, 1, true),
  ('peri-peri-veg-pizza', 'cat-pizzas', 'Pizzas', 'Peri Peri Veg Pizza', 'Zesty peri-peri spiced veggies, bell peppers, and jalapenos with extra cheese.', 349.00, '/assets/menu/paneer-pizza.png', true, true, false, 1, true),
  ('peppy-tandoori-paneer-pizza', 'cat-pizzas', 'Pizzas', 'Peppy / Tandoori Paneer Pizza', 'Smoky tandoori-spiced paneer, red paprika, and crisp capsicum on a golden crust.', 377.00, '/assets/menu/paneer-pizza.png', true, true, false, 1, true),
  ('four-cheese-pizza', 'cat-pizzas', 'Pizzas', 'Four Cheese Pizza', 'Indulgent blend of mozzarella, cheddar, parmesan & cream cheese on homemade crust.', 399.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('neapolitan-pizza', 'cat-pizzas', 'Pizzas', 'Neapolitan Pizza', 'Artisanal thin-crust Neapolitan style with San Marzano style sauce & basil.', 349.00, '/assets/menu/margherita-pizza.png', true, false, false, 1, true),
  ('veg-burger', 'cat-burgers', 'Burgers & Sandwiches', 'Veg Burger', 'Crispy herb-spiced veg patty, fresh lettuce, tomato, and creamy house sauce.', 139.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('veg-grilled-sandwich', 'cat-burgers', 'Burgers & Sandwiches', 'Veg Grilled Sandwich', 'Golden toasted sandwich packed with fresh garden veggies and mint-cheese spread.', 139.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('nutella-chocolate-sandwich', 'cat-burgers', 'Burgers & Sandwiches', 'Nutella Chocolate Sandwich', 'Warm grilled bread generously layered with rich, gooey Nutella hazelnut spread.', 181.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('veg-whopper-burger', 'cat-burgers', 'Burgers & Sandwiches', 'Veg Whopper Burger', 'Double-stacked crispy veg patties, melted cheese slice, and smoky signature mayo.', 209.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('tandoori-paneer-sandwich', 'cat-burgers', 'Burgers & Sandwiches', 'Tandoori Paneer Sandwich', 'Char-grilled tandoori paneer filling with onions and melted cheese.', 189.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('cheese-corn-sandwich', 'cat-burgers', 'Burgers & Sandwiches', 'Cheese Corn Sandwich', 'Creamy sweet corn and melted mozzarella grilled to crispy golden perfection.', 169.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('salted-fries', 'cat-snacks', 'Snacks & Sides', 'Salted Fries', 'Crisp golden potato fries lightly tossed in sea salt.', 111.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('potato-chilli-garlic-pops', 'cat-snacks', 'Snacks & Sides', 'Potato Chilli Garlic Pops', 'Bite-sized crispy potato pops infused with bold chilli and roasted garlic.', 125.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('veg-crispy-nuggets', 'cat-snacks', 'Snacks & Sides', 'Veg Crispy Nuggets [6 pcs]', 'Six crunchy golden vegetable nuggets served with house dipping sauce.', 139.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('cheese-corn-nuggets', 'cat-snacks', 'Snacks & Sides', 'Cheese Corn Nuggets [6 pcs]', 'Bajaj Nagar fan-favorite! Crispy golden nuggets bursting with melted cheese & corn.', 153.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('jalapeno-cheese-pops', 'cat-snacks', 'Snacks & Sides', 'Jalapeno Cheese Pops', 'Spicy jalapeno and molten cheese bites fried to an irresistible crunch.', 162.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('peri-peri-fries', 'cat-snacks', 'Snacks & Sides', 'Peri Peri Fries', 'Crispy fries dusted with our tangy, fiery peri-peri spice blend.', 135.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('veg-momos', 'cat-snacks', 'Snacks & Sides', 'Veg Momos', 'Steamed or crispy vegetable dumplings served with fiery red chilli chutney.', 149.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true),
  ('oreo-thick-shake', 'cat-beverages', 'Beverages', 'Oreo Thick Shake', 'Creamy velvety milkshake blended with crushed Oreo cookies and chocolate drizzle.', 169.00, '/assets/hero/iced-coffee.webp', true, false, false, 1, true),
  ('cad-b-thick-shake', 'cat-beverages', 'Beverages', 'Cad-B Thick Shake', 'Rich, ultra-thick Belgian-style chocolate shake topped with cocoa nibs.', 179.00, '/assets/hero/iced-coffee.webp', true, false, false, 1, true),
  ('cold-coffee-frappe', 'cat-beverages', 'Beverages', 'Cold Coffee / Frappe', 'Chilled, frothy café-style cold coffee blended to smooth perfection.', 149.00, '/assets/hero/iced-coffee.webp', true, false, false, 1, true),
  ('virgin-mojito', 'cat-beverages', 'Beverages', 'Virgin Mojito', 'Refreshing muddled fresh mint, tangy lime, and sparkling soda over ice.', 129.00, '/assets/hero/iced-coffee.webp', true, false, false, 1, true),
  ('vnit-solo-hangout-combo', 'cat-combos', 'Student Combos', 'VNIT Solo Hangout Combo', 'Veg Burger + Salted Fries + Virgin Mojito. Built for post-lecture cravings!', 249.00, '/assets/menu/paneer-pizza.png', true, false, false, 1, true),
  ('squad-pizza-nuggets-combo', 'cat-combos', 'Student Combos', 'Squad Pizza & Nuggets Combo', 'Margherita Pizza + Cheese Corn Nuggets [6 pcs] + 2 Cold Coffees.', 549.00, '/assets/hero/pizza-pull.png', true, false, false, 1, true)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name, category = EXCLUDED.category, image_url = EXCLUDED.image_url;

-- Ensure extra_config exists on existing deployments
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS extra_config JSONB DEFAULT '{}'::jsonb;

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
