# Guide de déploiement Vercel — ArtéNova Design Prod

Ce document détaille l'architecture Serverless, la configuration des variables d'environnement, les commandes **PowerShell** de déploiement et les vérifications post-déploiement pour héberger **ArtéNova Design Prod** sur **Vercel**.

---

## 1. Architecture de déploiement Vercel

L'application repose sur une architecture hybride compatible à la fois avec le développement local (`server.ts`) et le runtime Serverless de Vercel (`api/index.ts`) :

- **Frontend statique (`dist/`)** : application React 19 + Vite 8 + Tailwind CSS 4 compilée via `npm run build` et servie par le CDN Vercel.
- **Fonction Serverless Express (`api/index.ts`)** : point d'entrée Vercel exportant l'application Express configurée dans `server/brandApi.ts` (sans `app.listen()`).
- **Routage (`vercel.json`)** :
  - `/api/(.*)` est routé vers `/api` (`api/index.ts`), avec `maxDuration: 60`.
  - Toutes les routes non-API (`/((?!api(?:/|$)).*)`) basculent vers `/index.html` pour le routage côté client, après résolution des fichiers statiques de `dist/`.

---

## 2. Paramètres du projet dans Vercel

Lors de l'importation du dépôt GitHub (`https://github.com/FullStackFlow-dev/Artenova-Design-Prod`) dans le tableau de bord Vercel :

| Paramètre | Valeur attendue |
|---|---|
| **Framework Preset** | `Vite` |
| **Root Directory** | `./` |
| **Install Command** | `npm install` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Node.js Version** | `22.x` (déclaré dans `package.json`) |

---

## 3. Variables d'environnement par environnement

Aucune clé secrète ne doit être préfixée par `VITE_` ni inscrite dans le code source ou dans `vercel.json`.

| Variable | Development (`.env`) | Preview (Vercel) | Production (Vercel) | Obligatoire |
|---|---|---|---|---|
| `GEMINI_API_KEY` | Clé de développement | Clé dédiée Preview/Test | Clé de production | **Oui** |
| `APP_URL` | `http://localhost:3000` | Optionnel | Optionnel | Non |
| `PORT` | `3000` | Ignoré sur Vercel | Ignoré sur Vercel | Non |

> **Bonne pratique Preview :** configurez une clé `GEMINI_API_KEY` distincte (à quota limité) pour l'environnement **Preview** afin d'isoler les tests des branches de la clé de **Production**.

---

## 4. Procédure de déploiement (PowerShell)

### Étape 1 — Vérifications locales préalables

```powershell
npm install
npm run lint
npm run build
```

### Étape 2 — Connexion et liaison au projet Vercel

Installez le CLI Vercel si nécessaire, puis liez le dossier local au projet Vercel :

```powershell
npm install -g vercel
vercel login
vercel link
```

### Étape 3 — Configuration des variables d'environnement

Ajoutez `GEMINI_API_KEY` séparément pour **Preview** puis pour **Production** :

```powershell
vercel env add GEMINI_API_KEY preview
vercel env add GEMINI_API_KEY production
```

Vérifiez la liste des variables configurées :

```powershell
vercel env ls
```

### Étape 4 — Déploiement Preview et validation

Déployez d'abord une version **Preview** (jamais directement en Production sans test préalable) :

```powershell
vercel
```

Testez ensuite l'URL Preview fournie par Vercel (voir section 5).

### Étape 5 — Promotion en Production (après validation)

Une fois l'environnement Preview validé :

```powershell
vercel --prod
```

> **Alternative Git :** si le dépôt GitHub est connecté à Vercel, chaque Pull Request génère automatiquement un déploiement **Preview**, et la fusion sur la branche principale déclenche le déploiement **Production**.

---

## 5. Vérifications après déploiement (PowerShell)

Remplacez `https://votre-deploiement.vercel.app` par l'URL retournée par Vercel :

### 5.1. Vérifier le frontend et la santé de l'API

```powershell
$BaseUrl = "https://votre-deploiement.vercel.app"

# 1. Vérifier l'interface frontend
(Invoke-WebRequest -Uri "$BaseUrl/" -UseBasicParsing).StatusCode

# 2. Vérifier l'endpoint de santé Serverless
Invoke-RestMethod -Uri "$BaseUrl/api/health" -Method Get
```

Résultat attendu pour `/api/health` :
```json
{
  "status": "ok",
  "service": "artenova-design-prod"
}
```

### 5.2. Vérifier la validation backend et `POST /api/generate-brand`

```powershell
# Test de validation (mode invalide -> HTTP 400 attendu)
try {
  Invoke-RestMethod -Uri "$BaseUrl/api/generate-brand" `
    -Method Post `
    -ContentType "application/json" `
    -Body '{"mode":"invalid"}'
} catch {
  $_.Exception.Response.StatusCode.value__
}

# Test fonctionnel en mode brand (HTTP 200 attendu si GEMINI_API_KEY est configurée)
$Body = @{
  mode = "brand"
  brandName = "Maison Solstice"
  sector = "Architecture & Mobilier"
  style = "Minimaliste"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$BaseUrl/api/generate-brand" `
  -Method Post `
  -ContentType "application/json" `
  -Body $Body
```

### 5.3. Checklist complète de validation

- [ ] Page d'accueil chargée sans erreur dans la console navigateur (`F12`).
- [ ] `GET /api/health` retourne `200 OK` avec JSON valide.
- [ ] Les 4 modes de génération (`Nom & Secteur`, `URL`, `Image`, `Prompt`) fonctionnent via `POST /api/generate-brand`.
- [ ] Le mode sombre / clair, les sliders du studio, les mockups et l'exportation (`SVG`, `PNG`, `Favicon`, `Brand Kit ZIP`) fonctionnent normalement.
- [ ] Une route frontend inexistante affiche `index.html`, tandis que `/api/inconnu` retourne un JSON `404`.

---

## 6. Dépannage courant sur Vercel

| Symptôme | Cause probable | Solution |
|---|---|---|
| **503** sur `/api/generate-brand` | `GEMINI_API_KEY` absente dans Preview/Production, ou pic de charge Gemini | Vérifier `vercel env ls`, ajouter `GEMINI_API_KEY` sur le bon environnement et redéployer. |
| **413 Payload Too Large** | Image envoyée dépassant le plafond de 4,5 Mo de Vercel | L'interface compresse déjà au-delà de 2,4 Mo et le backend borne à 2,5 Mo ; privilégier PNG/JPG/WebP standard. |
| **504 Gateway Timeout** | Timeout sur plan Vercel Hobby (10s max par défaut) avec `url_context` | Activer Fluid Compute ou utiliser un plan supportant `maxDuration: 60`. |
| **404 HTML** sur `/api/*` | Conflit de rewrite ou dossier `api/` absent | Vérifier la présence de `api/index.ts` et des rewrites dans `vercel.json`. |
