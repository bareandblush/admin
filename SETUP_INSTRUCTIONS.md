# Setup Instructions for Product Admin Dashboard

## Quick Debugging Steps

If you're getting "unknown error" when uploading products, follow these steps:

### 1. Check Environment Variables

Make sure you have a `.env.local` file in the project root with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

**How to get these values:**

1. Go to your Supabase project dashboard
2. Go to Settings → API
3. Copy the "Project URL" for `NEXT_PUBLIC_SUPABASE_URL`
4. Copy the "anon public" key for `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Test Database Connection

Use the "Test Connection" button in the dashboard to verify your database connection.

### 3. Verify Database Tables

Make sure you've run all the SQL commands from `SUPABASE_SETUP.md` in your Supabase SQL editor.

Required tables:

- `products`
- `product_variants`
- `product_images`

### 4. Check RLS Policies

Ensure you have the correct Row Level Security policies:

```sql
-- Check if RLS policies exist
SELECT * FROM pg_policies WHERE schemaname = 'public';
```

If no policies exist, run the policy creation commands from `SUPABASE_SETUP.md`.

### 5. Common Issues

**"Database connection failed"**

- Check your environment variables
- Verify your Supabase project is active
- Check your internet connection

**"Product creation failed"**

- Verify the `products` table exists
- Check if RLS policies allow INSERT operations
- Make sure required fields are not null

**"Variant creation failed"**

- Verify the `product_variants` table exists
- Check foreign key constraints

**"Image creation failed"**

- Verify the `product_images` table exists
- Check if image URLs are accessible

### 6. Manual Testing

You can test database operations directly in Supabase:

```sql
-- Test inserting a product
INSERT INTO products (handle, title, available_for_sale, price_range_min, price_range_max)
VALUES ('test-product', 'Test Product', true, 10.00, 10.00);

-- Check if it was inserted
SELECT * FROM products WHERE handle = 'test-product';
```

### 7. Browser Console

Check your browser's developer console (F12) for any JavaScript errors or network issues.

## Need Help?

If you're still having issues:

1. Use the "Test Connection" button first
2. Check the browser console for detailed error messages
3. Verify your Supabase project settings
4. Make sure all database tables and policies are set up correctly
