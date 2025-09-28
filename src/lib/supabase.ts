import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price_sek: number;
  stock: number;
  category: string;
  tags: string[];
  images: string[];
  is_published: boolean;
  weight_g: number;
  materials: string;
  size_care: string;
  created_at: string;
  updated_at: string;
};

export type Customer = {
  id: string;
  email: string;
  phone?: string;
  name?: string;
  address_json?: any;
  country: string;
  created_at: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id?: string;
  total_sek: number;
  vat_sek: number;
  shipping_sek: number;
  status: 'new' | 'packed' | 'shipped' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'refunded';
  tracking_url?: string;
  stripe_checkout_session_id?: string;
  stripe_payment_intent_id?: string;
  customer_email: string;
  customer_name?: string;
  customer_phone?: string;
  shipping_address?: any;
  created_at: string;
  paid_at?: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  qty: number;
  unit_price_sek: number;
  product_title: string;
  product_image?: string;
};

export type Page = {
  id: string;
  slug: string;
  title: string;
  content_md: string;
  updated_at: string;
};