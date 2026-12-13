# Password Strength Analyzer

A small browser-based password strength checker. It evaluates length, character variety, estimated entropy, common passwords, repeated characters, and familiar sequences. It can also generate cryptographically random password suggestions.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Privacy and limitations

- Password analysis happens in the browser. Passwords are not sent to a server or saved to storage.
- Suggestions use the browser's Web Crypto API and are generated locally.
- The uniqueness indicator flags common or repetitive patterns. It does not compare against old passwords or a breach database.
- Entropy and strength are estimates, not guarantees. Use a password manager and a unique password for every account.
- The app makes no external network requests.