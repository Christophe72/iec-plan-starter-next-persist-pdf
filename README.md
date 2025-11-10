# IEC Plan Starter — Persistence + PDF

Fonctions:
- Placement drag-and-drop de symboles IEC sur A4.
- Persistance via Prisma/SQLite.
- Export PDF côté serveur via Puppeteer.

## Démarrage
```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
# http://localhost:3000
```

## Remarques
- Puppeteer utilise `--no-sandbox`. Sur VPS, installe les dépendances système de Chromium si nécessaire.
- En hébergement serverless contraint, bascule l'export vers `@react-pdf/renderer`.
