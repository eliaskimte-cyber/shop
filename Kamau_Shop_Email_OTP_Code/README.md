# Kamau Shop — Marketplace Upgrade

This is the upgraded account-first Kamau Shop website, built on the supplied 20-product GitHub Pages website and original product photos.

## Main files

- `index.html` — customer shopping homepage (login-first gate).
- `product.html` — product detail page.
- `my-orders.html` — customer order history.
- `admin.html` — private owner dashboard.
- `auth.js` — Supabase customer authentication and access checks.
- `admin.js` — customer, activity, order and product administration.
- `app.js`, `product.js`, `styles.css` — storefront and shopping interactions.
- `products.json` — supplied 20-product catalogue.
- `assets/products/` — all 20 supplied product images.
- `supabase/schema.sql` — database tables, RLS policies, signup trigger and product seed.
- `supabase-config.js` — add your own Supabase Project URL and public anon/publishable key here.
- `SUPABASE_SETUP.md` — step-by-step setup and deployment guide.

## Important

The website is not connected to a live Supabase project until you complete `SUPABASE_SETUP.md`. Never put a Supabase service-role/secret key in browser code. Email/password sign-in is included; phone login needs an SMS provider configuration. Checkout saves an order to Supabase and then opens WhatsApp. No online payment gateway is connected.


## Email verification code

Signup uses Supabase email OTP verification. In Supabase, keep email confirmations enabled and edit **Authentication → Email Templates → Confirm signup** to include `{{ .Token }}` (a six-digit code). The customer enters that code on the Kamau Shop verification screen; the browser verifies it using Supabase `verifyOtp` with `type: 'signup'`. Resend uses Supabase `resend` with `type: 'signup'`. This requires the Supabase email template to be configured for a token, not only a confirmation URL.
