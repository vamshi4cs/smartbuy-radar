# SmartBuy Radar — Supabase setup

## Free project
1. Create a Supabase account at https://supabase.com/dashboard.
2. Create a project named `smartbuy-radar`.
3. Select **Free** plan.
4. Preferred region: **South Asia (Mumbai / ap-south-1)**. Region is selected at creation and cannot be changed later. If Mumbai is unavailable in your project selector, choose Singapore (ap-southeast-1) rather than a distant US/EU region.
5. Generate a strong database password and save it in your password manager. Do not commit it to GitHub.
6. Wait for the database to finish provisioning.

## Apply schema
1. Open SQL Editor → New query.
2. Copy all of `supabase/schema.sql` into the editor.
3. Run it and confirm all tables and policies are created.

## Create the first administrator
1. Open Authentication → Users.
2. Add your own email as an administrator user (use an email you control).
3. Confirm the user/email if prompted.
4. Copy that user's UUID.
5. In SQL Editor run:
   ```sql
   insert into public.admin_users(user_id, role)
   values ('PASTE-YOUR-AUTH-USER-UUID-HERE', 'owner');
   ```
6. Do not add public sign-up to the admin panel. Admin accounts should be invited/created by you only.

## Connect the public website
Open Project Settings → API (or API Keys):
- Project URL
- Publishable/anon key (safe for browser use when RLS is enabled)

Put those two values into `supabase-config.js` in the marked placeholders. This file is public, so it must contain **only** the project URL and publishable/anon key.

**Never** put the database password, service_role/secret key, personal access token or other secret in `supabase-config.js`, GitHub Pages, or browser JavaScript.

## Admin panel
Open `admin.html` on your deployed site. Sign in using the Auth user created above. The admin panel can create draft products and translations, add a checked price and affiliate URL, and submit for approval. The public site only reads products with status `approved` and affiliate links with status `approved`.

## Free-plan limitations
Supabase Free currently includes 500 MB database size, 1 GB file storage, 5 GB egress and 50,000 monthly active users; low-activity projects may pause after 7 days. Free plan does not include automatic database backups. Export important data periodically. Confirm current limits on https://supabase.com/pricing.

## Important operating rules
- Verify price, seller, stock, warranty and return terms before approving a listing.
- Add affiliate URLs only after the relevant affiliate programme approves the account and link.
- Keep product claims evidence-based; do not claim hands-on testing unless performed.
- Public pages can read only approved catalogue content. All catalogue writes require an authenticated admin account and RLS admin membership.
- This starter does not automatically scrape retailer websites or infer live prices.
