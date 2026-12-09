# Armor Front

3D multiplayer tanková hra do prohlížeče (Three.js + Node.js + Socket.IO). Až 6 hráčů v místnosti, každý proti každému (do 10 zničení).

- Mapy: Moskva, New York, Berlín
- Tanky: Scout, Medium, Heavy, Destroyer (jiné HP, rychlost, poškození, nabíjení)
- Jazyky: čeština a angličtina, přezdívka, změna ovládání (Controls) se ukládá v prohlížeči
- Server je autoritativní: pohyb, střely, zásahy, zničení, respawn a skóre řeší `server.js`
- Rychlá hra, soukromé místnosti s čtyřmístným kódem

## Spuštění lokálně
```bash
npm install
npm start          # http://localhost:3000
```
Otevři adresu ve více oknech nebo na více počítačích v síti (`http://IP-POČÍTAČE:3000`).
Port a limit zničení: `PORT=8080 KILL_LIMIT=15 npm start`.

## Nahrání na GitHub
```bash
git init && git add . && git commit -m "Armor Front"
git branch -M main
git remote add origin https://github.com/TVOJE-JMENO/armor-front.git
git push -u origin main
```

## Online hraní (potřebuje běžící server)
GitHub Pages umí jen statické soubory, multiplayer tam sám neběží. Nasaď repozitář na hosting pro Node.js
(např. Render, Railway, Fly.io): Build `npm install`, Start `npm start`. Hosting zajistí HTTPS a port přes `PORT`.

## Ovládání (výchozí)
W/S jízda, A/D zatáčení, myš míření věže, levé tlačítko střelba, Shift zrychlení, Space ruční brzda, Tab skóre.

## Struktura
- `server.js` herní server a místnosti
- `public/shared.js` tanky a mapy (společné pro server i klienta)
- `public/index.html`, `public/game.js` menu, 3D vykreslování, HUD, vstup
