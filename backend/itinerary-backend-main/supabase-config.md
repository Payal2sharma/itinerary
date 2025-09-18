# Supabase Database Configuration

## Environment Variables (.env file)

Create a `.env` file in the root directory with the following content:

```env
# Supabase Configuration
SUPABASE_URL=https://vitqdcwqltciezktqenc.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here

# Database Connection (if you want to use direct PostgreSQL connection)
DATABASE_URL=postgresql://postgres:payal#2025@db.vitqdcwqltciezktqenc.supabase.co:5432/postgres
DB_HOST=db.vitqdcwqltciezktqenc.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=payal#2025
```

## Important Notes:

1. **Replace `[YOUR-PASSWORD]`** with your actual Supabase database password
2. **Replace `your_anon_key_here`** with your actual Supabase anon key (found in your Supabase dashboard)
3. The current application is already configured to use Supabase client (`@supabase/supabase-js`)
4. You don't need to change the existing code - it will automatically use the environment variables

## Getting Your Supabase Keys:

1. Go to your Supabase dashboard
2. Navigate to Settings > API
3. Copy the "Project URL" (for SUPABASE_URL)
4. Copy the "anon public" key (for SUPABASE_ANON_KEY)
5. For the database password, go to Settings > Database and use the password you set when creating the project

## Current Setup:

Your application is already using the Supabase client library, so you just need to:
1. Create the `.env` file with the correct values
2. Make sure to replace the placeholder values with your actual credentials
3. The application will automatically connect to your Supabase database
