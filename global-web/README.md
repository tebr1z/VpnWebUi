# Vexira VPN — Global Web

Public customer website for Vexira Digital LLC, developed by VexiraLabs with VexiraHost infrastructure. This is separate from the existing administrator panel in `web/`.

## Run and deploy

No runtime packages or build dependencies are required. Node.js 22+ builds static files.

```sh
npm run build
npm run check
npm test
npm run dev
```

Deploy `dist/` as a static website. `src/config.mjs` contains public configuration only. Edit its origin when moving to your own domain, then rebuild. English, Turkish, Azerbaijani and Russian navigation/pages are generated. Legal originals are English and Turkish; the Azerbaijani and Russian legal pages explicitly identify the English document.

Stable app-store URLs: `/privacy/`, `/terms/`, `/delete-account/`, `/support/`. Public pages and legal texts work without JavaScript or sign-in. Enable public access before using a URL in a store listing.

## Customer API

Account actions call `https://novapi.vexirahost.com/api`: register, login, verify email, resend verification, reset password, profile update, usage and connection status. No admin endpoint is called. Add the website's exact HTTPS origin to the backend's `CORS_ORIGINS`, preserve any existing allowed origins, and restart the backend. Live functionality also requires the updated backend, database and working SMTP. Backend credentials never belong in this repository or browser files. Error states remain visible when the API cannot be reached.

JWTs are stored only in the current tab's sessionStorage. Sign-out clears that tab's token; it does not revoke other device sessions. Public API requests omit authentication. No browser VPN tunnel is created by the customer site.

## Downloads

Android links to the user-confirmed Google Play listing. The direct ARM64 APK is version 1.2.0/code 12 and signed with the existing upload certificate; `.sha256` provides an integrity checksum. A copy installed from Play may use a different Play App Signing certificate: installing this direct APK over such a copy is subject to Android signature matching. Do not uninstall an existing app unless the user understands local-data loss. App Store, Windows and macOS are marked coming soon and have no invented download links. Update config and the APK together for later releases. No keystore, AAB or signing credential is distributed.

## Legal and data requests

Operator/name confirmed by the owner: Vexira Digital LLC; VexiraLabs and VexiraHost are the product/infrastructure brands. Contact is the email already declared in the app: support@vpn.vexirahost.com. Verify that this mailbox is monitored and receives requests. No unverified postal address, registration number, governing jurisdiction, audit certification or guaranteed performance is invented.

Texts reflect the actual backend's persistent account, session, traffic and security records; they do not repeat the mobile app's older blanket zero-logs wording. Before store submission, align the app's embedded privacy text and Data Safety/App Privacy answers with the implemented behavior, confirm legal entity details and retention operations, and obtain jurisdiction-appropriate review. An accessible website alone does not certify store or legal compliance.

`/delete-account/` provides a request path without login or app installation. It prepares an email and displays its text; the customer must send it. It never claims that a draft is a received request or a completed deletion. Support must verify ownership, remove account-linked data and remote VPN access, handle lawful retention and communicate completion. The existing backend has no automatic user-facing account deletion endpoint. Apps offering account creation also need an in-app deletion path: [Google](https://support.google.com/googleplay/android-developer/answer/13327111), [Apple](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage). Existing app legal text, in-app deletion and backend operations are not silently certified by this website.

`_headers` contains security headers for hosts that support that format. On other hosts apply equivalent HTTPS, CSP, no-sniff, frame denial and referrer settings in the reverse proxy. No optional analytics or advertising is installed.
