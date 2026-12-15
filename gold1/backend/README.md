# Golden Bag online setup

The store and admin page work in two modes:

- **Demo**: `config.js` is empty, data stays in each browser.
- **Online** (live since 2026-12-15, project golden-bag in Mohamed Tony's Supabase, region Frankfurt): `config.js` has a Supabase URL and key. Products and offers edited in the admin page show for every visitor, every website order is saved in the database, and the admin signs in with an email and password.

## Steps (about 15 minutes, free plan)

1. Create a Supabase project (supabase.com), region Frankfurt (closest to Egypt).
2. SQL Editor: paste `backend/schema.sql` and run it.
3. Authentication > Sign In / Providers: turn off "Allow new users to sign up".
4. Authentication > Users > Add user: the shop owner's email and a strong password.
5. SQL Editor, with that user's email:
   `insert into public.admins (user_id) select id from auth.users where email = 'OWNER_EMAIL';`
6. Project Settings > API: copy the Project URL and the anon public key into `config.js`.
7. Open `admin.html`, sign in, go to Settings and press any Save once. This uploads the current catalog to the database.

## Notes

- The anon key is public by design. The rules in `schema.sql` allow visitors only to read the catalog and add a new order.
- Photos uploaded from the admin page are stored inside the catalog. When there are many, move them to Supabase Storage.
- Orders still open WhatsApp for the customer, so nothing changes for the shop's routine.

## Moving to the shop's account

Supabase > Project Settings > General > Transfer project, to the shop's organization. The URL and keys stay the same, so the site needs no change. Don't link the project to GitHub through Supabase before the transfer.
