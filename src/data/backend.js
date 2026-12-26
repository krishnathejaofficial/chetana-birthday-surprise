/**
 * Google Sheets backend (Apps Script web app). Paste the web app URL here
 * (it ends in /exec), or set VITE_SHEETS_API in Vercel > Settings > Environment Variables.
 * Without a URL the site still works, just without chat and cloud features.
 * Setup guide: backend/SETUP.md
 */
export const BACKEND_URL = import.meta.env.VITE_SHEETS_API ||
  'https://script.google.com/macros/s/AKfycbxCcvkZTd7Tu1UoUVaHi5B53XT7Z8j28BnKuzspIGhVbdCG9QKQhz-jpPujYgzLt0Oi/exec';
