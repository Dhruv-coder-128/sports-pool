# Sports Day – live brackets

Admin ek j, darek game no potano head. Head potani game update kare, baki badha ne live notification.

## Chalavvu (tamara PC par)
    node server.js
Console ma **Admin link** ane **Same Wi-Fi link** dekhashe. Admin link khol, pachi **Admin** tab ma darek game no head link malshe (Copy / WhatsApp).
- Badha ne `http://<tamara-ip>:3000/` aapo = view only.
- Head ne tena game no link aapo = te fakt te game edit kari shake.

## Internet par mukvu (badha dur thi vapre te mate)
Node 18+ hoy tevi koi pan host par (Render, Railway, Fly...). Start command: `node server.js`.
- `ADMIN_KEY` env set karo (admin code), `DATA_DIR` ne persistent disk par rakho, nahi to restart par data jase.
- HTTPS hoy to phone "Add to Home screen" ane Phone alerts saras chale.

## Data
`data/db.json` ma badhu save thay che (backup mate copy kari lo).
