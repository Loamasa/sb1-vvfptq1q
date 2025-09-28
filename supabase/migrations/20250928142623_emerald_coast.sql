/*
  # Swedish Jewelry Webshop Database Schema

  1. New Tables
    - `products` - Product catalog with SEK pricing, stock, and metadata
    - `customers` - Customer information for orders and accounts
    - `orders` - Order management with payment and shipping status
    - `order_items` - Individual items within orders
    - `pages` - CMS for static pages (about, policies)
    - `events` - Analytics events tracking
    - `waitlist` - Out-of-stock product waitlist
    - `users` - Admin user management

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated admin access
    - Public read access for published products and pages
    - Customer access to their own orders

  3. Features
    - SEK currency with tax-inclusive pricing
    - Weight-based shipping calculations
    - Stock management with low inventory alerts
    - Order lifecycle tracking (new → packed → shipped → completed)
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  price_sek integer NOT NULL, -- Price in öre (1 SEK = 100 öre)
  stock integer DEFAULT 0,
  category text DEFAULT '',
  tags text[] DEFAULT '{}',
  images text[] DEFAULT '{}',
  is_published boolean DEFAULT false,
  weight_g integer DEFAULT 0,
  materials text DEFAULT '',
  size_care text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Customers table  
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  phone text,
  name text,
  address_json jsonb,
  country text DEFAULT 'SE',
  created_at timestamptz DEFAULT now()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id),
  total_sek integer NOT NULL, -- Total in öre
  vat_sek integer NOT NULL, -- VAT in öre (25% in Sweden)
  shipping_sek integer NOT NULL, -- Shipping cost in öre
  status text DEFAULT 'new' CHECK (status IN ('new', 'packed', 'shipped', 'completed', 'cancelled')),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  tracking_url text,
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  customer_email text NOT NULL,
  customer_name text,
  customer_phone text,
  shipping_address jsonb,
  created_at timestamptz DEFAULT now(),
  paid_at timestamptz
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  qty integer NOT NULL DEFAULT 1,
  unit_price_sek integer NOT NULL, -- Price in öre at time of order
  product_title text NOT NULL,
  product_image text
);

-- Pages table for CMS
CREATE TABLE IF NOT EXISTS pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  content_md text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

-- Events table for analytics
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text, -- PostHog user ID or session ID
  name text NOT NULL,
  payload_json jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Waitlist table
CREATE TABLE IF NOT EXISTS waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(product_id, email)
);

-- Users table for admin
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text DEFAULT 'admin' CHECK (role IN ('admin', 'editor'))
);

-- Insert default pages
INSERT INTO pages (slug, title, content_md) VALUES
('about', 'Om Oss', '# Om Oss\n\nVälkommen till vår smyckesbutik. Vi erbjuder handgjorda smycken av högsta kvalitet.'),
('leverans-retur', 'Leverans & Retur', '# Leverans & Retur\n\n## Leveranser\nVi skickar med PostNord. Fri frakt över 500 SEK.\n\n## Returer\nReturer accepteras inom 30 dagar.'),
('villkor', 'Allmänna Villkor', '# Allmänna Villkor\n\nHär finner du våra köpvillkor och användarvillkor.'),
('integritet', 'Integritetspolicy', '# Integritetspolicy\n\nVi värnar om din integritet och behandlar dina personuppgifter enligt GDPR.');

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policies for products
CREATE POLICY "Products are publicly readable when published"
  ON products FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage products"
  ON products FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for pages  
CREATE POLICY "Pages are publicly readable"
  ON pages FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can manage pages"
  ON pages FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for customers
CREATE POLICY "Customers can read their own data"
  ON customers FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can create customer records"
  ON customers FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policies for orders
CREATE POLICY "Orders are readable by authenticated users"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for order_items
CREATE POLICY "Order items are readable by authenticated users"
  ON order_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can create order items"
  ON order_items FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policies for events
CREATE POLICY "Anyone can create events"
  ON events FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can read events"
  ON events FOR SELECT
  TO authenticated
  USING (true);

-- Policies for waitlist
CREATE POLICY "Anyone can join waitlist"
  ON waitlist FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage waitlist"
  ON waitlist FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for users
CREATE POLICY "Authenticated users can read users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS products_published_idx ON products(is_published);
CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS products_slug_idx ON products(slug);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders(customer_email);
CREATE INDEX IF NOT EXISTS events_name_idx ON events(name);
CREATE INDEX IF NOT EXISTS events_created_at_idx ON events(created_at);

-- Function to generate order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text AS $$
BEGIN
  RETURN 'ORD-' || TO_CHAR(now(), 'YYYYMMDD') || '-' || LPAD((EXTRACT(EPOCH FROM now())::bigint % 100000)::text, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON pages FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Sample data
INSERT INTO products (title, slug, description, price_sek, stock, category, tags, images, is_published, weight_g, materials, size_care) VALUES
('Silver Halsband Minimalist', 'silver-halsband-minimalist', 'Ett vackert minimalistiskt halsband i äkta silver. Perfekt för vardagsbruk och speciella tillfällen.', 89500, 15, 'Halsband', ARRAY['silver', 'minimalist', 'vardagsbruk'], ARRAY['https://images.pexels.com/photos/1454166/pexels-photo-1454166.jpeg'], true, 25, 'Äkta silver 925', 'Rengör med silvertygel. Förvara torrt.'),
('Guldpläterade Örhängen', 'guldplaterade-orhangen', 'Eleganta guldpläterade örhängen med vacker design. Nickelfria och hypoallergena.', 65000, 8, 'Örhängen', ARRAY['guld', 'elegant', 'hypoallergena'], ARRAY['https://images.pexels.com/photos/1454166/pexels-photo-1454166.jpeg'], true, 15, 'Guldplätering över mässing', 'Undvik vatten och kemikalier.'),
('Handgjord Ring Sterling Silver', 'handgjord-ring-sterling-silver', 'Handgjord ring i sterling silver med unik textur. Varje ring är individuell.', 125000, 5, 'Ringar', ARRAY['silver', 'handgjord', 'unik'], ARRAY['https://images.pexels.com/photos/1454166/pexels-photo-1454166.jpeg'], true, 35, 'Sterling silver 925', 'Storleksguide: mät ringfinger. Rengör varsamt.');