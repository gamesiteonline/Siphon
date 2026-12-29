# Contributing to Siphon

For bugs, include your Android version, Siphon version, device architecture if known, and steps to reproduce with non-sensitive examples. Follow [SECURITY.md](SECURITY.md) for security reports.

Start pull requests from main. Describe what changed and how you verified it. Include relevant tests, and screenshots for interface changes. Keep private credentials, release keys and local build outputs outside the repository.

Follow the [build guide](SIPHON.md). For Android changes, run TypeScript checks and the relevant contract tests, including `node scripts/siphon/verify.mjs`. For website changes, serve the docs folder locally and test desktop and phone widths. Some inherited Maglev tests depend on upstream branding and distribution.
