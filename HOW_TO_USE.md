# Restaurant Ordering App — How to use

No server, no monthly fee, no commission. It is only a few files.

## Files
| File | Who uses it | What it does |
|---|---|---|
| `index.html` | Customer | Menu, cart, send order on WhatsApp, pay by UPI QR |
| `counter.html` | Owner (counter phone) | Receives orders, kitchen slip, bill, discount, daily report, history |
| `tables.html` | Owner / developer | Makes and prints one QR code per table |
| `setup.html` | Developer only | Restaurant name, WhatsApp, UPI, tables, menu |
| `config.js` | All pages | Your saved settings (made by `setup.html`) |

Customers only know `index.html` (through the table QR). Never give them the other links.

## Step 1 — Setup (developer)
1. Open `setup.html` in a browser.
2. Fill: restaurant name (default **My Restaurant**), WhatsApp number (e.g. `919876543210`), UPI ID, number of tables, optional Counter PIN, optional background image link.
3. Add the menu, one line per item: `Category | Item | Price | veg or non-veg | image link (optional)`.
   Have a menu photo? Copy the **AI prompt** on the page, give it to any AI with the photo, and paste the answer.
4. Press **Download settings** and replace the old `config.js` with the new one.

## Step 2 — Put it online (free)
Upload the whole folder to Netlify Drop, Cloudflare Pages or GitHub Pages. You get a website address like `https://myrestaurant.netlify.app/`.

## Step 3 — Table QR codes
Open `tables.html`, check the website address, press **Make QR codes**, then **Print**. Put one on each table.

## Step 4 — Set up the counter phone (once)
1. Open `.../counter.html` on the counter phone (use the same browser always, e.g. Chrome).
2. Press **Yes, this is my counter phone** (enter the PIN if you set one).
3. Tip: add this page to the Home screen.

## Daily use
1. Customer scans the table QR → picks items → **View order** → enters name and phone → **Send order on WhatsApp**.
2. You get a WhatsApp message "NEW ORDER · TABLE 4" with items, total and an **Add to counter** link.
3. Tap the link on the counter phone. The order becomes a **Kitchen slip** (print it if you want).
4. Customer can pay by the UPI QR shown after ordering and press **Online payment done**. At the counter press **Paid Cash** or **Paid UPI**.
5. Press **Served** when food is delivered. Use **Discount** (`10%` or `50`) and **Slip / Bill** to print the bill.
6. The top of the page shows today's orders, earned, pending and best seller. Change the date to see old days.

If the link does not open, copy the WhatsApp message and paste it in the box on the counter page.

## Saving data
Orders are saved on the counter phone (in the browser). Do not clear browser data. Press **Backup (JSON)** every week and **Excel (CSV)** for accounts. **Restore** loads a backup on a new phone.

For automatic cloud backup, deploy a Google Apps Script Web App that writes the POST JSON to a Google Sheet, then paste the Web App URL in **Setup → Google Apps Script backup / Google Sheets webhook URL**. The counter will send every order and bill change to the sheet. The JSON/CSV downloads remain available as local backups.

## Menu updates
Open `counter.html`, unlock it with the Counter PIN, then use **Edit menu item** to change name, category, price, image or veg/non-veg type. **Delete menu item** removes it from the menu. Changes are shared with open customer pages.

## Good to know
- The Add-to-counter link only works on the registered counter phone. A customer who opens it just sees the lock screen. The PIN adds extra safety. (Because there is no server, this is protection, not bank-level security.)
- The UPI QR shows the amount before any discount. Final bill is at the counter.
- Add food photos by putting image links in the menu lines. Without a link, a nice icon is shown.
