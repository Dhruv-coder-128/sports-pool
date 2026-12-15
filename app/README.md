# Sports Day – live brackets

Admin ek j, darek game no potano head. Head potani game update kare, baki badha ne live notification.

## Chalavvu (tamara PC par)
    node server.js
Console ma **Admin link** ane **Same Wi-Fi link** dekhashe. Admin link khol, pachi **Admin** tab ma darek game no head link malshe (Copy / WhatsApp).
- Badha ne `http://<tamara-ip>:3000/` aapo = view only.
- Head ne tena game no link aapo = te fakt te game edit kari shake.

## Internet par (100% free, card vagar)
Render free web service + Upstash Redis free (data mate). Env vars: ADMIN_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN.
Render free 15 min idle pachi sleep thay (pehlo khulvo ~1 min), data Upstash ma safe rahe che.

## Data
`data/db.json` ma badhu save thay che (backup mate copy kari lo).
