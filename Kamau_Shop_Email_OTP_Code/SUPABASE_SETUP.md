# Kamau Shop — connect the marketplace to Supabase

This package contains the upgraded customer website, private admin page, order-history page, database schema and your 20 original product images. The Supabase connection is intentionally not pre-filled: the shop owner must create/own the Supabase project and add its public Project URL and anon/publishable key.

## What is included

- Account-first sign-in and account creation screen.
- Email/password authentication through Supabase Auth.
- Customer profile records (name and phone number).
- Customer order history.
- Orders saved in the database before WhatsApp opens.
- Private admin page at `admin.html` for customers, recent activity, orders and product price/visibility records.
- Database row-level security (RLS) policies in `supabase/schema.sql`.
- Existing 20 products, existing supplied photos and the shop's current WhatsApp number.

**Important first-release limitation:** registration/login is email + password. The signup form also collects the customer's phone number. Phone-number/password login needs Supabase phone authentication and an SMS provider configured; it is not enabled by this starter package. Product catalogue display still reads `products.json`; the admin page's database product edits are saved to the `products` table, so update `products.json` too before publishing any storefront price/name/image changes. No card/M-Pesa payment gateway is connected. Checkout saves an order and hands off to WhatsApp.

## Step 1 — create your own Supabase project

1. Open https://supabase.com and sign in.
2. Create a new project named `Kamau Shop`.
3. Choose a strong database password and save it somewhere private.
4. Wait for the project to finish provisioning.

## Step 2 — create the database

1. In the Supabase project, open **SQL Editor**.
2. Choose **New query**.
3. Open `supabase/schema.sql` from this package.
4. Copy the entire SQL file into the editor and click **Run**.
5. Confirm the tables `profiles`, `products`, `orders`, `order_items`, and `customer_activity` were created.

The SQL creates the tables, profile-on-signup trigger, product seed records and Row Level Security policies. Customers can read their own profile/orders only. Admin access is checked against the `profiles.role` value in the database.

## Step 3 — configure Supabase Auth

1. In Supabase, open **Authentication → Providers → Email** and make sure Email is enabled.
2. Keep email confirmation enabled for real customer accounts.
3. Open **Authentication → Email Templates → Confirm signup**. Change the email body so it sends the numeric token, not a clickable link. For example:

```html
<h2>Kamau Shop verification code</h2>
<p>Your 6-digit verification code is:</p>
<h1>{{ .Token }}</h1>
<p>Enter this code on the Kamau Shop registration screen. Do not share it.</p>
```

   The template must contain `{{ .Token }}`. The website calls Supabase `verifyOtp` with `type: 'signup'` to check the code.
4. Open **Authentication → URL Configuration**.
5. Set **Site URL** to your exact GitHub Pages website address.
6. Add your exact website address as a redirect URL. Also add the local test URL `http://localhost:8000/**` if testing locally.

## Step 4 — connect the website

1. In Supabase open **Project Settings → API** (the labels may vary slightly).
2. Copy the **Project URL**.
3. Copy the **anon/public** or **publishable** key.
4. Open `supabase-config.js` in this package.
5. Replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY` with those two values.

The anon/publishable key is designed for browser use with RLS enabled. **Never put a `service_role`, secret, database password or personal access token in `supabase-config.js`, HTML, JavaScript, GitHub, or a screenshot.**

## Step 5 — create and authorise your owner account

1. Deploy the site or test it locally.
2. Open the website and create your own account using your owner email address.
3. Confirm your email if Supabase asks you to.
4. In Supabase open **SQL Editor** and run this command, replacing the email with your exact owner email:

```sql
update public.profiles
set role = 'admin'
where email = 'YOUR_OWNER_EMAIL';
```

5. Sign out and sign back in.
6. Open `admin.html`. Your owner account should now see the dashboard.

Do not share your owner password. Do not grant the admin role to customer accounts. There is intentionally no public admin-registration button.

## Step 6 — publish to GitHub Pages

Upload all files and folders from the extracted package to the root of the same GitHub repository, including `assets/`, `supabase/`, `supabase-config.js`, `auth.js`, `admin.html`, `admin.js`, `my-orders.html`, and `my-orders.js`. Keep the folder structure unchanged. Commit the changes and wait for GitHub Pages to deploy.

## Step 7 — test before inviting customers

- Create a separate test customer account.
- Confirm the email and sign in.
- Check that the profile appears in `profiles`.
- Place a test order and check `orders` and `order_items`.
- Confirm the order reference appears in the WhatsApp message.
- Sign in as owner and confirm the customer/order appear in `admin.html`.
- Confirm the test customer cannot access the admin dashboard.
- Test suspension and confirm the suspended user is refused access.

## Honest deployment status

This ZIP is a prepared code package, not a live connected production system yet. The connection becomes active only after you create the Supabase project, run the SQL, add the project URL/public key, configure Auth redirects and deploy the updated website. The admin page has not been tested against your private Supabase project because its credentials do not exist in this package yet.
