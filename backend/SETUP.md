# Connect the "Chetana Birthday Project" Google Sheet

This turns on the private chat, the wishes wall, notes for special dates and cloud backup.
It takes about 10 minutes. You only do it once.

## 1. Add the script to your sheet

1. Open the Google Sheet **Chetana Birthday Project**.
2. Click **Extensions → Apps Script**. A new tab opens.
3. Delete everything in `Code.gs`. Paste in the whole of [`backend/Code.gs`](Code.gs) from this repo.
4. Click the project name at the top ("Untitled project") and rename it to `Chetana Birthday Project`.
5. Click **Save** (the disk icon).

## 2. Run setup once

1. In the toolbar's function dropdown, pick **setup**, then click **Run**.
2. Google asks for permission:
   - Click **Review permissions** and choose your account.
   - On "Google hasn't verified this app", click **Advanced**, then **Go to Chetana Birthday Project (unsafe)**. This is normal for your own scripts.
   - Click **Allow**.
3. Go back to the sheet. It now has the tabs **Messages, Sessions, Wishes, Notes**. Your Google Drive also has a private folder for chat photos and voice notes.

## 3. Settings (all optional)

To chat, each person types **their name** and the shared password **aashu**. Names that work:
- for her: Aashu, Chetana or Aashrita
- for you: Krishna or Teja

It works on any phone, and each phone stays signed in until it logs out (⋮ menu → Log out on this phone).

To change anything, add these in **Project Settings → Script properties**. No redeploy is needed:

| Property | What it does |
|---|---|
| `CHAT_PASSWORD` | A different shared password. Without it, the password is `aashu`. |
| `SITE_URL` | `https://chetanaaasritha.vercel.app`, used in the email alerts. |
| `HER_EMAIL` | She gets a short email when you message her. |
| `NOTIFY_EMAIL` | Where alerts go when she messages you. The default is your Google account. |

## 4. Deploy it as a web app

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.

"Anyone" only means the website can reach the script. Every chat action needs a sign-in token, and a token is only issued for the right name and password.

## 5. Give the URL to the website

Use either option:

- **Vercel (recommended):** Project → Settings → Environment Variables. Add `VITE_SHEETS_API` with the `/exec` URL, then redeploy.
- **Or in code:** paste the URL into `src/data/backend.js` and push.

The chat card ("Our little chat") then appears on the main page, under the scratch card.

## Using it

- **Chat:** Open it from the main page, type your name and the password, and start chatting.
  - Tap and hold a message to react, reply, copy, edit, star, pin, see its info, or delete it (for you or for everyone).
  - Swipe right on a message to reply. Double tap to send a heart.
  - The calendar button schedules a message for a future date and time.
  - Photos and voice notes are saved in your private Drive folder.
- **Messages tab:** All messages are kept here. Don't edit the columns by hand. To wipe everything, delete the rows from row 2 down.
- **Wishes tab:** Friends can leave a wish on the site. Tick **approved** to show it on the wishes wall.
- **Notes tab:** Add a row with a date and a message, and it appears in her morning greeting on that day.
  - `2027-01-01` shows on that one day only.
  - `01-01` shows on every 1 January.
  - So you can leave a note for her 25th or 30th birthday today.
- **Sessions tab:** One row per logged-in phone. Delete a row to log that phone out.

## Updating the script later

After you paste a new `Code.gs`, click **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.

## Limits worth knowing

- Messages arrive within 2 to 3 seconds while the chat is open. They are checked about once a minute while it is closed.
- There are no push notifications to a locked iPhone. Use `HER_EMAIL` and `NOTIFY_EMAIL` for alerts instead (at most one email every 10 minutes).
- `aashu` is easy to guess, and this code is in a public repo. Set your own `CHAT_PASSWORD` if you want real privacy. Sign-in allows 40 wrong tries a day.
- Photos are resized to 1440 px before upload. Voice notes can be up to 5 minutes long.
