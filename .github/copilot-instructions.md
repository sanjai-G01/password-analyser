# Project guidance

- Keep password analysis and generation in the browser; never transmit or persist entered passwords.
- Use `crypto.getRandomValues` for generated passwords.
- Keep the UI accessible, responsive, and honest about estimated strength and uniqueness.
- Run `npm run build` after changes.