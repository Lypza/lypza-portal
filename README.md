# LYPZA client portal

Static site served at https://portal.lypza.com by GitHub Pages. Invite-only: clients sign in with an email code; the operator also needs an authenticator code and sees the control panel.

- `index.html`: the page. `assets/portal.js`: the app. `assets/portal.css`: styles.
- Data and sign-in: Supabase project "Lypza Portal" (`lbwmwvppwnfgzvzjmehg`). The key in `portal.js` is the public publishable key. Row-level security in the `portal` schema decides who sees what.
- No third-party requests: supabase-js 2.45.4 (MIT) and the fonts (SIL OFL) are vendored under `assets/`.
- Security rules live in the page's Content-Security-Policy meta tag; `assets/guard.js` refuses framing. GitHub Pages cannot send custom headers; the same files deploy unchanged to a host that can.
