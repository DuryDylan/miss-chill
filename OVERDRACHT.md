# Overdracht: Miss Chill redesign

Branch: `redesign-2026`. Nog niet live; `main` = huidige live site (Vercel publiceert `main` automatisch).

## Starten

```bash
npm install
node serve.js        # http://localhost:3000
```

## Wat er gedaan is

- **Nieuw ontwerp, alle pagina's**: bordeaux/koraal/champagne, Bodoni Moda (koppen) + Jost (tekst).
  Gedeelde stijl en gedrag in `assets/mc.css` en `assets/mc.js`.
- **Homepage-intro**: scroll-gestuurde 3D-fles (Three.js), letters die samenkomen, illustratie die inzoomt.
- **3D-fles**: één module, `assets/bottle.js` (model, licht, glans).
  - Neutraal omgevingslicht; glas en materialen zoals geëxporteerd uit de GLB.
  - Glans = aparte laag die alleen licht toevoegt en de canvas-alpha ongemoeid laat
    (gewone additive blending maakte de glasranden zwart). Sterkte testen met `?glare=0.4`.
  - Glas-witheid: `envMapIntensity` van het glasmateriaal (nu 0.55).
- **Model**: web-versie `assets/models/miss-chill.glb` (1,4 MB, meshopt + WebP).
  Bronbestand `miss-chill-proefmodel-v7.glb` (5,4 MB) staat in de root en gaat niet online.
  Opnieuw comprimeren: zie de commando's bovenaan `assets/bottle.js`.
- **Knoppen**: interactieve hover-knop (21st.dev-patroon, in vanilla). Markup wordt opgebouwd door `mc.js`.
- **Producten**: flessen staan recht en kantelen bij hover. "Iets Nieuws"-kaart = gesluierde fles, "?"-zegel, lint "Binnenkort".
- **Rosé-pagina**: alleen 3D + de vooraanzicht-foto.
- **Kaart verdelers**: OpenStreetMap-tegels (CARTO vraagt nu een API-sleutel; de huidige live site heeft daar waarschijnlijk last van).
- **Foto's**: 600/800/1000 px-varianten + `srcset`, zodat gsm's kleine bestanden laden.
- **Hosting**: Vercel (DNS bij Cloudflare). `vercel.json` = cache-headers, `.vercelignore` = bronbestanden niet online.

## Nog open

- [ ] **Nieuwe productfoto** van de fles: PNG/WebP met transparante achtergrond, min. 1800 px hoog, recht van voren.
      Vervang `brand_assets/miss-chill-front.webp` en maak opnieuw de `-600` en `-1000`-varianten.
- [ ] **Vercel-plan nakijken**: het Hobby-plan is niet voor commercieel gebruik. Pro, of anders Cloudflare Pages.
- [ ] **21st.dev Magic MCP** is in Claude Code niet geïnstalleerd (eigen API-sleutel nodig).
- [ ] Testen in een echte browser: hover van de knoppen op de homepage (headless screenshots tonen daar soms een tussenbeeld).
- [ ] Ongebruikte bestanden opruimen (oude productfoto's three-quarter/back/angle/side/neck, `Moodboard.png`).
- [ ] Als alles klaar is: `redesign-2026` samenvoegen met `main` → Vercel zet het live.
