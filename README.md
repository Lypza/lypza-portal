# LYPZA client portal

Static site served at https://portal.lypza.com by GitHub Pages. Invite-only: clients sign in with an email code; the operator also needs an authenticator code and sees the control panel.

- `index.html`: the page. `assets/portal.js`: the app. `assets/portal.css`: styles.
- Data and sign-in: Supabase project "Lypza Portal" (`lbwmwvppwnfgzvzjmehg`). The key in `portal.js` is the public publishable key. Row-level security in the `portal` schema decides who sees what.
- No third-party requests: supabase-js 2.45.4 (MIT) and the fonts (SIL OFL) are vendored under `assets/`.
- Security rules live in the page's Content-Security-Policy meta tag; `assets/guard.js` refuses framing. GitHub Pages cannot send custom headers; the same files deploy unchanged to a host that can.

## Engagement forms and the vault backup

The operator's Forms tab (aal2 only) holds a fillable form for every delivery-kit document. Finishing a form writes a branded PDF and a JSON copy of the answers to the private `vault-mirror` bucket at `<vault code>/<folder>/<file>`. **Share with client** copies the PDF into the client's engagement documents. Schema: `db/003_engagement_forms.sql`.

To copy the bucket into the vault on the Mac:

```sh
SUPABASE_URL=https://lbwmwvppwnfgzvzjmehg.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<from the Supabase dashboard> \
VAULT_ENGAGEMENTS="<path to the vault's engagements folder>" \
node tools/vault-pull.mjs [--dry-run]
```

The script only adds or updates files. A file you edited in the vault is never overwritten: the portal's copy is saved beside it as `<name>.portal.<ext>`. **Never commit the service role key** or put it in any file in this repository.
