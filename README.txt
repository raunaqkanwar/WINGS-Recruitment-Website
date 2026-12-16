WINGS SIGN-UP WEBSITE — SETUP

IMPORTANT SECURITY NOTE
Never paste your Discord webhook URL into public HTML, a screenshot, or a public chat.
This website sends applications through a small server. The webhook URL is stored as a private environment variable on the hosting service.

FILES
- public/index.html: the WINGS application page
- server.js: receives applications and forwards them to your Discord webhook
- package.json: server dependencies

RUN IT ON YOUR COMPUTER
1. Install Node.js 18 or newer from https://nodejs.org/
2. Open a terminal in this folder.
3. Run: npm install
4. Set the secret environment variable:
   Windows PowerShell:
     $env:DISCORD_WEBHOOK_URL="PASTE_YOUR_WEBHOOK_URL_HERE"
     npm start
   macOS/Linux:
     DISCORD_WEBHOOK_URL="PASTE_YOUR_WEBHOOK_URL_HERE" npm start
5. Visit http://localhost:3000

PUT IT ONLINE
You need a Node.js host that supports environment variables (for example, Render or Railway).
1. Upload this project to a private GitHub repository.
2. Create a new Web Service on your host and connect that repository.
3. Build command: npm install
4. Start command: npm start
5. In the host's Environment Variables / Secrets settings, add:
   Name: DISCORD_WEBHOOK_URL
   Value: your copied Discord webhook URL
6. Deploy. Open the website URL the host gives you.

Do not put the webhook URL in index.html or commit it to GitHub.
If the webhook was ever exposed publicly, delete/regenerate it in Discord.
The application endpoint includes basic input checks and a simple per-IP cooldown.
