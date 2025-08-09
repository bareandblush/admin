# Supabase Setup Guide

## Environment Variables

Add the following environment variables to your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Database Schema

Run the following SQL in your Supabase SQL editor to create the required tables:

```sql
-- Create products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  handle VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  description_html TEXT,
  available_for_sale BOOLEAN DEFAULT true,
  price_range_min DECIMAL(10,2),
  price_range_max DECIMAL(10,2),
  featured_image_url TEXT,
  featured_image_alt TEXT,
  featured_image_width INTEGER,
  featured_image_height INTEGER,
  tags TEXT[],
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create product variants table
CREATE TABLE product_variants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  available_for_sale BOOLEAN DEFAULT true,
  price DECIMAL(10,2) NOT NULL,
  currency_code VARCHAR(3) DEFAULT 'USD',
  selected_options JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create product images table
CREATE TABLE product_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  width INTEGER,
  height INTEGER,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_products_handle ON products(handle);
CREATE INDEX idx_products_available ON products(available_for_sale);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_variant_id ON product_images(variant_id);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Create policies for SELECT (read) operations
CREATE POLICY "Allow public read access to products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Allow public read access to product variants" ON product_variants
  FOR SELECT USING (true);

CREATE POLICY "Allow public read access to product images" ON product_images
  FOR SELECT USING (true);

-- Create policies for INSERT (create) operations
CREATE POLICY "Allow public insert access to products" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert access to product variants" ON product_variants
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert access to product images" ON product_images
  FOR INSERT WITH CHECK (true);

-- Create policies for UPDATE operations (optional, for future use)
CREATE POLICY "Allow public update access to products" ON products
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public update access to product variants" ON product_variants
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public update access to product images" ON product_images
  FOR UPDATE USING (true) WITH CHECK (true);

-- Create policies for DELETE operations (optional, for future use)
CREATE POLICY "Allow public delete access to products" ON products
  FOR DELETE USING (true);

CREATE POLICY "Allow public delete access to product variants" ON product_variants
  FOR DELETE USING (true);

CREATE POLICY "Allow public delete access to product images" ON product_images
  FOR DELETE USING (true);

-- Create update trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_variants_updated_at BEFORE UPDATE ON product_variants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Migration for Existing Databases

If you have an existing database and need to add the variant-specific images feature, run this migration:

```sql
-- Add variant_id column to existing product_images table
ALTER TABLE product_images ADD COLUMN variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX idx_product_images_variant_id ON product_images(variant_id);
```

## Sample Data

After creating the tables, you can insert sample data:

```sql
-- Insert sample products
INSERT INTO products (handle, title, description, available_for_sale, price_range_min, price_range_max, featured_image_url, featured_image_alt, tags) VALUES
('basic-tee', 'Basic Tee', 'A comfortable basic tee made from 100% cotton.', true, 35.00, 35.00, '/image1.jpg', 'Basic Tee Product', ARRAY['clothing', 'basic']),
('acme-cup', 'Acme Cup', 'A beautiful ceramic cup perfect for your morning coffee.', true, 25.00, 25.00, '/image2.jpg', 'Acme Cup Product', ARRAY['home', 'kitchen']),
('premium-hoodie', 'Premium Hoodie', 'A warm and comfortable hoodie perfect for cold weather.', true, 75.00, 75.00, '/image1.jpg', 'Premium Hoodie Product', ARRAY['clothing', 'hoodie', 'winter']),
('wireless-headphones', 'Wireless Headphones', 'High-quality wireless headphones with noise cancellation.', true, 299.00, 299.00, '/image2.jpg', 'Wireless Headphones', ARRAY['electronics', 'audio', 'wireless']),
('smart-watch', 'Smart Watch', 'Advanced fitness tracking with heart rate monitoring.', true, 199.00, 199.00, '/image1.jpg', 'Smart Watch', ARRAY['fitness', 'smartwatch', 'health']),
('bluetooth-speaker', 'Bluetooth Speaker', 'Waterproof portable speaker with 20-hour battery life.', true, 89.00, 89.00, '/image2.jpg', 'Bluetooth Speaker', ARRAY['audio', 'portable', 'bluetooth']);

-- Insert product variants
INSERT INTO product_variants (product_id, title, available_for_sale, price, selected_options) VALUES
((SELECT id FROM products WHERE handle = 'basic-tee'), 'Small', true, 35.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'basic-tee'), 'Medium', true, 35.00, '[{"name": "Size", "value": "Medium"}]'),
((SELECT id FROM products WHERE handle = 'basic-tee'), 'Large', true, 35.00, '[{"name": "Size", "value": "Large"}]'),
((SELECT id FROM products WHERE handle = 'acme-cup'), 'Default Title', true, 25.00, '[]'),
((SELECT id FROM products WHERE handle = 'premium-hoodie'), 'Small', true, 75.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'premium-hoodie'), 'Medium', true, 75.00, '[{"name": "Size", "value": "Medium"}]'),
((SELECT id FROM products WHERE handle = 'premium-hoodie'), 'Large', true, 75.00, '[{"name": "Size", "value": "Large"}]'),
((SELECT id FROM products WHERE handle = 'wireless-headphones'), 'Black', true, 299.00, '[{"name": "Color", "value": "Black"}]'),
((SELECT id FROM products WHERE handle = 'wireless-headphones'), 'White', true, 299.00, '[{"name": "Color", "value": "White"}]'),
((SELECT id FROM products WHERE handle = 'smart-watch'), 'Small', true, 199.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'smart-watch'), 'Medium', true, 199.00, '[{"name": "Size", "value": "Medium"}]'),
((SELECT id FROM products WHERE handle = 'bluetooth-speaker'), 'Black', true, 89.00, '[{"name": "Color", "value": "Black"}]'),
((SELECT id FROM products WHERE handle = 'bluetooth-speaker'), 'Red', true, 89.00, '[{"name": "Color", "value": "Red"}]');

-- Insert additional products with size variants
INSERT INTO products (handle, title, description, available_for_sale, price_range_min, price_range_max, featured_image_url, featured_image_alt, tags) VALUES
('casual-shirt', 'Casual Shirt', 'A comfortable casual shirt perfect for everyday wear.', true, 45.00, 45.00, '/image1.jpg', 'Casual Shirt Product', ARRAY['clothing', 'casual', 'shirt']),
('denim-jacket', 'Denim Jacket', 'Classic denim jacket with modern styling.', true, 85.00, 85.00, '/image2.jpg', 'Denim Jacket Product', ARRAY['clothing', 'denim', 'jacket']),
('sneakers', 'Comfortable Sneakers', 'Lightweight sneakers for maximum comfort.', true, 65.00, 65.00, '/image1.jpg', 'Sneakers Product', ARRAY['footwear', 'sneakers', 'comfort']),
('winter-coat', 'Winter Coat', 'Warm winter coat to keep you cozy in cold weather.', true, 120.00, 120.00, '/image2.jpg', 'Winter Coat Product', ARRAY['clothing', 'winter', 'coat']);

-- Insert variants for new products
INSERT INTO product_variants (product_id, title, available_for_sale, price, selected_options) VALUES
-- Casual Shirt variants
((SELECT id FROM products WHERE handle = 'casual-shirt'), 'Small', true, 45.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'casual-shirt'), 'Medium', true, 45.00, '[{"name": "Size", "value": "Medium"}]'),
-- Denim Jacket variants
((SELECT id FROM products WHERE handle = 'denim-jacket'), 'Small', true, 85.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'denim-jacket'), 'Medium', true, 85.00, '[{"name": "Size", "value": "Medium"}]'),
-- Sneakers variants
((SELECT id FROM products WHERE handle = 'sneakers'), 'Small', true, 65.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'sneakers'), 'Medium', true, 65.00, '[{"name": "Size", "value": "Medium"}]'),
-- Winter Coat variants
((SELECT id FROM products WHERE handle = 'winter-coat'), 'Small', true, 120.00, '[{"name": "Size", "value": "Small"}]'),
((SELECT id FROM products WHERE handle = 'winter-coat'), 'Medium', true, 120.00, '[{"name": "Size", "value": "Medium"}]');

-- Insert product images (general product images)
INSERT INTO product_images (product_id, url, alt_text, width, height, position) VALUES
((SELECT id FROM products WHERE handle = 'basic-tee'), '/image1.jpg', 'Basic Tee', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'acme-cup'), '/image2.jpg', 'Acme Cup', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'premium-hoodie'), '/image1.jpg', 'Premium Hoodie', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'wireless-headphones'), '/image2.jpg', 'Wireless Headphones', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'smart-watch'), '/image1.jpg', 'Smart Watch', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'bluetooth-speaker'), '/image2.jpg', 'Bluetooth Speaker', 800, 800, 0);

-- Insert variant-specific images (example for wireless headphones)
INSERT INTO product_images (product_id, variant_id, url, alt_text, width, height, position) VALUES
-- Black variant images
((SELECT id FROM products WHERE handle = 'wireless-headphones'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'wireless-headphones') AND title = 'Black'),
 '/headphones-black-1.jpg', 'Wireless Headphones Black - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'wireless-headphones'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'wireless-headphones') AND title = 'Black'),
 '/headphones-black-2.jpg', 'Wireless Headphones Black - Side View', 800, 800, 1),
-- White variant images
((SELECT id FROM products WHERE handle = 'wireless-headphones'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'wireless-headphones') AND title = 'White'),
 '/headphones-white-1.jpg', 'Wireless Headphones White - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'wireless-headphones'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'wireless-headphones') AND title = 'White'),
 '/headphones-white-2.jpg', 'Wireless Headphones White - Side View', 800, 800, 1);

-- Insert variant-specific images for basic tee (size variants)
INSERT INTO product_images (product_id, variant_id, url, alt_text, width, height, position) VALUES
-- Small variant images
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Small'),
 '/image1.jpg', 'Basic Tee Small - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Small'),
 '/image2.jpg', 'Basic Tee Small - Back View', 800, 800, 1),
-- Medium variant images
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Medium'),
 '/image2.jpg', 'Basic Tee Medium - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Medium'),
 '/image1.jpg', 'Basic Tee Medium - Back View', 800, 800, 1),
-- Large variant images
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Large'),
 '/image1.jpg', 'Basic Tee Large - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'basic-tee'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'basic-tee') AND title = 'Large'),
 '/image2.jpg', 'Basic Tee Large - Back View', 800, 800, 1);

-- Insert variant-specific images for new products with size variants
INSERT INTO product_images (product_id, variant_id, url, alt_text, width, height, position) VALUES
-- Casual Shirt variants
((SELECT id FROM products WHERE handle = 'casual-shirt'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'casual-shirt') AND title = 'Small'),
 '/image1.jpg', 'Casual Shirt Small - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'casual-shirt'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'casual-shirt') AND title = 'Small'),
 '/image2.jpg', 'Casual Shirt Small - Back View', 800, 800, 1),
((SELECT id FROM products WHERE handle = 'casual-shirt'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'casual-shirt') AND title = 'Medium'),
 '/image2.jpg', 'Casual Shirt Medium - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'casual-shirt'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'casual-shirt') AND title = 'Medium'),
 '/image1.jpg', 'Casual Shirt Medium - Back View', 800, 800, 1),

-- Denim Jacket variants
((SELECT id FROM products WHERE handle = 'denim-jacket'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'denim-jacket') AND title = 'Small'),
 '/image1.jpg', 'Denim Jacket Small - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'denim-jacket'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'denim-jacket') AND title = 'Small'),
 '/image2.jpg', 'Denim Jacket Small - Back View', 800, 800, 1),
((SELECT id FROM products WHERE handle = 'denim-jacket'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'denim-jacket') AND title = 'Medium'),
 '/image2.jpg', 'Denim Jacket Medium - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'denim-jacket'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'denim-jacket') AND title = 'Medium'),
 '/image1.jpg', 'Denim Jacket Medium - Back View', 800, 800, 1),

-- Sneakers variants
((SELECT id FROM products WHERE handle = 'sneakers'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'sneakers') AND title = 'Small'),
 '/image1.jpg', 'Sneakers Small - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'sneakers'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'sneakers') AND title = 'Small'),
 '/image2.jpg', 'Sneakers Small - Side View', 800, 800, 1),
((SELECT id FROM products WHERE handle = 'sneakers'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'sneakers') AND title = 'Medium'),
 '/image2.jpg', 'Sneakers Medium - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'sneakers'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'sneakers') AND title = 'Medium'),
 '/image1.jpg', 'Sneakers Medium - Side View', 800, 800, 1),

-- Winter Coat variants
((SELECT id FROM products WHERE handle = 'winter-coat'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'winter-coat') AND title = 'Small'),
 '/image1.jpg', 'Winter Coat Small - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'winter-coat'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'winter-coat') AND title = 'Small'),
 '/image2.jpg', 'Winter Coat Small - Back View', 800, 800, 1),
((SELECT id FROM products WHERE handle = 'winter-coat'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'winter-coat') AND title = 'Medium'),
 '/image2.jpg', 'Winter Coat Medium - Front View', 800, 800, 0),
((SELECT id FROM products WHERE handle = 'winter-coat'),
 (SELECT id FROM product_variants WHERE product_id = (SELECT id FROM products WHERE handle = 'winter-coat') AND title = 'Medium'),
 '/image1.jpg', 'Winter Coat Medium - Back View', 800, 800, 1);
```

## Features Implemented

1. **Product Listing**: Fetches all products from Supabase
2. **Product Details**: Individual product pages with variants and images
3. **Search & Filtering**: Support for querying products with filters
4. **Error Handling**: Graceful error handling for database issues
5. **Loading States**: Loading indicators while fetching data
6. **Type Safety**: Full TypeScript support with proper types
7. **Variant-Specific Images**: Images that change based on selected product variants

## Variant-Specific Images Feature

This feature allows you to associate specific images with product variants. When a user selects a variant (e.g., "Small", "Black"), the product gallery will automatically switch to show images specific to that variant.

### How it works:

1. **Database Schema**: The `product_images` table now includes a `variant_id` field that links images to specific variants
2. **Image Priority**:
   - If variant-specific images exist, they will be displayed when that variant is selected
   - If no variant-specific images exist, the default product images will be shown
3. **Fallback**: The system gracefully falls back to general product images when variant-specific images are not available

### Database Structure:

- **General Product Images**: Images with `variant_id = NULL` (shown by default)
- **Variant-Specific Images**: Images with `variant_id` pointing to a specific variant

### Example Usage:

```sql
-- Add variant-specific images for a product
INSERT INTO product_images (product_id, variant_id, url, alt_text, position) VALUES
('product-uuid', 'variant-uuid', '/variant-image.jpg', 'Variant specific image', 0);
```

### Implementation Details:

- The feature is implemented in the product context and gallery components
- Variant selection automatically triggers image updates
- The system maintains backward compatibility with existing products

## Files Modified

- `lib/supabase.ts` - Supabase client configuration
- `lib/supabase/products.ts` - Product fetching functions
- `components/grid/products.tsx` - Updated to use Supabase
- `app/product/[handle]/page.tsx` - Updated to use Supabase
- `app/checkout/page.tsx` - New checkout page with address selection
