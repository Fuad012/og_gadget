OG GADGET - how to run
1. Install Node.js (nodejs.org). Open this folder in a terminal.
2. Run:  node server.js
3. Store:        http://localhost:3000
   Owner panel:  http://localhost:3000/owner   (not linked anywhere on the store)

FIRST TIME (create your password)
- The first time you run the server it prints a SETUP KEY in the terminal (or your host's logs).
- Open /owner, enter the setup key, then choose a password (8+ characters).
- You are then shown a RECOVERY CODE once. Save it somewhere safe (photo, notes, password manager).
- Optional: choose your own setup key with  SETUP_KEY=MyKey123 node server.js

SIGN IN
- Open /owner and enter your password.

FORGOT PASSWORD
- On the sign-in box press "Forgot password?", enter your recovery code and choose a new password.
- You get a new recovery code each time. The old one stops working.
- Lost the recovery code too? On the server run:  node server.js --reset-owner
  Then start the server again and create a new password with the setup key.

Wrong password, recovery code or setup key 5 times blocks that device for 10 minutes.
Your password is stored scrambled (hashed) in data/owner.json. On a host with a temporary disk (some free plans),
attach a persistent disk or the password and your edits will be lost on restart.

In the owner panel you can change prices, easy buy amounts, notes, deals, mark gadgets in or out of stock,
add or delete gadgets and upload photos. Press Save changes and customers see the update straight away.
Deploy on any Node host (Render, Railway, a VPS). Static-only hosting cannot save owner edits.
Prices are sample prices apart from the Deals this week list. WhatsApp number: top of public/app.js (WA) and public/index.html.
