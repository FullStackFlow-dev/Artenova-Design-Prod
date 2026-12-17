# ArtéNova Design Prod
### AI-Powered Visual Identity & Brand Design Studio

**ArtéNova Design Prod** est un studio de branding génératif assisté par intelligence artificielle, conçu pour créer, personnaliser et exporter des identités visuelles professionnelles.

La plateforme permet de transformer une idée, un nom de marque, un site web, une image d'inspiration ou une description créative en une identité visuelle structurée comprenant des concepts de logos, des palettes chromatiques, des associations typographiques et des supports de présentation.

L'objectif est de simplifier le processus de création d'une identité de marque tout en offrant une expérience de personnalisation visuelle avancée.

---

## Aperçus de l'application

### Barre d'entrée intelligente (Générateur Multi-Sources)
Quatre modes d'entrée commutables (*Nom & Secteur*, *Lien de site URL*, *Image / Croquis* et *Prompt libre*) pour lancer la synthèse d'une identité de marque complète.

![Barre d'entrée intelligente — ArtéNova Design Prod](docs/screenshots/01-hero-generateur.png)

### Mode de contraste sombre (Lumière claire / Contraste sombre)
Bascule complète de l'interface en contraste sombre `#0D0D0F` / `#161619` avec persistance locale et accents champagne `#C29B57`.

![Mode de contraste sombre — ArtéNova Design Prod](docs/screenshots/07-mode-sombre.png)

### Studio de personnalisation vectorielle en temps réel
Ajustement instantané de la direction créative, du format (horizontal, empilé, icône), de la paire typographique, de la palette chromatique, de l'épaisseur du tracé et exportation directe (SVG, PNG 2048px, Favicon 512px).

![Studio de personnalisation en temps réel](docs/screenshots/02-studio-personnalisation.png)

### Propositions de logos vectoriels et déclinaisons
Trois concepts architecturaux distincts (*Arche & Étoile Nova*, *Monogramme Géométrique*, *Signature Épurée*) accompagnés de leurs déclinaisons de format.

![Trois propositions de logos vectoriels et déclinaisons](docs/screenshots/03-declinaisons-concepts.png)

### Charte graphique automatisée (HEX / RGB & zone de protection)
Génération automatique des codes HEX/RGB, des règles d'espacement (`Marge 1×`) et des spécifications typographiques.

![Charte graphique automatisée](docs/screenshots/04-charte-graphique.png)

### Studio de mockups : en-tête web, packaging, textile et réseaux sociaux
Visualisation directe du logotype sur l'en-tête du site cible, coffret rigide, étiquette tissée, icône mobile / favicon et kit réseaux sociaux.

![Aperçu boutique et en-tête web](docs/screenshots/05-studio-mockups.png)

![Supports physiques, icône mobile et kit réseaux sociaux](docs/screenshots/06-supports-physiques-social.png)

---

## 1. Présentation du projet

ArtéNova Design Prod associe intelligence artificielle générative, design graphique et outils de personnalisation vectorielle dans une interface web interactive.

La plateforme s'adresse notamment aux entrepreneurs, créateurs de marques, designers, agences créatives et développeurs souhaitant concevoir rapidement des identités visuelles cohérentes.

### Objectifs principaux

- Automatiser la conception initiale d'identités visuelles.
- Générer des concepts de logos adaptés au positionnement d'une marque.
- Proposer des palettes chromatiques personnalisées.
- Associer des typographies cohérentes avec l'univers graphique.
- Personnaliser les éléments visuels en temps réel.
- Produire des ressources graphiques exploitables sur différents supports.
- Centraliser les éléments d'une identité de marque dans un Brand Kit exportable.

---

## 2. Fonctionnalités principales

### 2.1. Génération intelligente d'identités visuelles

La plateforme propose quatre modes de génération :

| Mode | Description |
|---|---|
| Nom & Secteur | Génération à partir du nom, du secteur d'activité, du slogan et du style souhaité. |
| Analyse URL | Analyse d'un site web existant pour proposer une nouvelle direction artistique. |
| Image / Croquis | Analyse d'une image, d'un moodboard ou d'un ancien logo pour construire une identité visuelle. |
| Prompt libre | Création d'une identité visuelle à partir d'une description créative personnalisée. |

La génération repose sur l'API Google Gemini.

### 2.2. Concepts de logos

Chaque génération propose trois directions créatives :

- **Arche Nova** : identité architecturale et géométrique.
- **Monogramme AN** : approche basée sur les initiales et les formes géométriques.
- **Atelier Épuré** : signature visuelle minimaliste.

Les concepts peuvent être personnalisés et déclinés selon différents formats.

### 2.3. Personnalisation graphique

L'interface permet de configurer :

- Le concept de logo.
- Le format horizontal, empilé ou monogramme.
- Les surfaces claires et sombres.
- Les palettes chromatiques.
- Les couleurs d'accent personnalisées.
- Les associations typographiques.
- L'épaisseur des tracés.
- L'espacement des lettres.
- L'affichage du sous-titre.

### 2.4. Gestion des palettes chromatiques

La plateforme propose des palettes prédéfinies et des palettes générées par IA.

Chaque palette comprend notamment :

- Couleur de fond.
- Couleur principale.
- Couleur secondaire.
- Couleur d'accent.
- Déclinaisons pour les interfaces claires et sombres.

Les couleurs sont représentées au format HEX et peuvent également être converties en RGB.

### 2.5. Mockups et variations graphiques

La plateforme intègre des espaces de présentation permettant de visualiser les identités générées et leurs différentes déclinaisons.

### 2.6. Exportation des ressources

Les utilisateurs peuvent exporter :

| Ressource | Format |
|---|---|
| Logo vectoriel | SVG |
| Logo haute résolution | PNG |
| Favicon | PNG 512 × 512 |
| Brand Kit complet | ZIP |
| Design Tokens | JSON |
| Charte graphique | HTML |

Le Brand Kit regroupe notamment :

- Les différentes déclinaisons du logo.
- Les exports graphiques.
- Les informations chromatiques.
- Les associations typographiques.
- Les paramètres géométriques.
- Une charte graphique HTML.

---

## 3. Architecture technique

Le projet repose sur une architecture hybride composée d'un frontend React/Vite (`dist/`), d'un module API Express partagé (`server/brandApi.ts`) et d'une intégration serveur avec Google Gemini, exécutable aussi bien en local (`server.ts`) qu'en **Vercel Serverless Function** (`api/index.ts`).

### Architecture générale

```mermaid
flowchart TB
    Root[ArtéNova Design Prod]
    Root --> FE[Frontend — Vite SPA]
    Root --> API[Backend Express — server/brandApi.ts]
    Root --> RT[Runtimes d'exécution]
    Root --> EE[Export Engine]

    subgraph Frontend
        FE --> R[React 19]
        FE --> TS[TypeScript]
        FE --> TW[Tailwind CSS 4]
        FE --> V[Vite 8]
        FE --> L[Lucide React]
        FE --> M[Motion]
    end

    subgraph Backend[Backend & Sécurité]
        API --> VAL[Validation · SSRF · MIME · Taille]
        API --> RL[Limiteur anti-rafale]
        API --> SDK[Google GenAI SDK]
        SDK --> GEM[Gemini Interactions API]
    end

    subgraph Runtimes[Runtimes Local & Vercel]
        RT --> LOC[server.ts — Développement & Local]
        RT --> VRC[api/index.ts — Vercel Serverless]
    end

    subgraph Export_Engine[Export Engine]
        EE --> SVG[SVG Generator]
        EE --> PNG[PNG Renderer 2048px]
        EE --> FAV[Favicon Generator 512px]
        EE --> ZIP[Brand Kit ZIP + HTML]
    end
```

### Flux de génération

```mermaid
flowchart TD
    U([Utilisateur]) --> UI[Interface React]
    UI --> GEN[Brand Generator Multi-Sources]
    GEN -->|POST /api/generate-brand| ROUTE{Vercel Rewrite / Local Server}
    ROUTE --> API[Express App — server/brandApi.ts]
    API --> SEC[Contrôles : Mode · URL publique · Image ≤ 2,5 Mo · Rate limit]
    SEC --> GEM[Google Gemini API — gemini-4-hydrogen]
    GEM -->|Pic de charge 503| RETRY[Réessai exponentiel & bascule gemini-3.5-flash-lite]
    RETRY --> JSON[Génération structurée JSON]
    GEM --> JSON
    JSON --> VAL[Validation & normalisation]
    VAL --> STUDIO[Interface de personnalisation en temps réel]
    STUDIO --> EXP[Exportation SVG · PNG · Favicon · Brand Kit ZIP]
```

---

## 4. Stack technologique

### Frontend

| Technologie | Utilisation |
|---|---|
| React 19 | Construction de l'interface utilisateur |
| TypeScript | Typage statique et fiabilité du code |
| Vite 8 | Serveur de développement et compilation |
| Tailwind CSS 4 | Stylisation et design responsive |
| Lucide React | Icônes de l'interface |
| Motion | Animations et interactions |

### Backend

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution |
| Express.js | Serveur HTTP et API REST |
| TypeScript | Développement backend typé |
| Google GenAI SDK | Intégration de l'intelligence artificielle |
| dotenv | Gestion des variables d'environnement |

### Génération et exportation

| Technologie | Utilisation |
|---|---|
| Google Gemini | Génération et analyse multimodales |
| SVG | Génération de logos vectoriels |
| HTML Canvas | Rendu des images PNG |
| JSZip | Création des archives Brand Kit |

---

## 5. Structure du projet

```text
Artenova-Design-Prod/
│
├── api/
│   └── index.ts                  # Point d'entrée Serverless Vercel (export default app)
│
├── server/
│   └── brandApi.ts               # Module API Express partagé (validation, sécurité, Gemini)
│
├── src/
│   ├── components/
│   │   ├── ArtNovaLogo.tsx
│   │   ├── BrandGeneratorBar.tsx
│   │   ├── BrandMockups.tsx
│   │   └── BrandVariations.tsx
│   ├── types/
│   │   └── brand.ts
│   ├── utils/
│   │   └── exportLogo.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── docs/
│   ├── VERCEL_DEPLOYMENT.md      # Guide complet de déploiement Vercel
│   └── screenshots/
│       ├── 01-hero-generateur.png
│       ├── 02-studio-personnalisation.png
│       ├── 03-declinaisons-concepts.png
│       ├── 04-charte-graphique.png
│       ├── 05-studio-mockups.png
│       ├── 06-supports-physiques-social.png
│       └── 07-mode-sombre.png
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── bun.lock
├── server.ts                     # Serveur local (dev Vite + prod statique)
├── tsconfig.json
├── vercel.json                   # Configuration Vercel (Build, Functions, Rewrites)
├── vite.config.ts
└── README.md
```

---

## 6. Installation et configuration

### Prérequis

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Node.js.
- npm ou Bun.
- Git.
- Une clé API Google Gemini.

### 6.1. Cloner le dépôt

```bash
git clone https://github.com/FullStackFlow-dev/Artenova-Design-Prod.git

cd Artenova-Design-Prod
```

### 6.2. Installer les dépendances

Avec npm :

```bash
npm install
```

Ou avec Bun :

```bash
bun install
```

### 6.3. Configurer les variables d'environnement

Copier `.env.example` vers `.env` à la racine du projet :

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
PORT=3000
```

Variables :

| Variable | Description | Environnements |
|---|---|---|
| `GEMINI_API_KEY` | Clé API Google Gemini (côté serveur uniquement). | Local, Preview Vercel, Production Vercel |
| `APP_URL` | URL locale de l'application (optionnelle sur Vercel). | Local |
| `PORT` | Port d'écoute du serveur Express local (`3000` par défaut). | Local |

**Important :** la clé API doit rester exclusivement côté serveur. Ne jamais l'exposer dans une variable `VITE_*`, dans `vercel.json` ou dans un dépôt Git public.

### 6.4. Démarrage et commandes locales

| Commande | Rôle |
|---|---|
| `npm run dev` | Démarre le serveur Express local avec Vite HMR en middleware sur `http://localhost:3000`. |
| `npm run lint` | Vérifie le typage TypeScript complet (`tsc --noEmit`). |
| `npm run build` | Compile le frontend React/Vite dans `dist/`. |
| `npm start` | Démarre le serveur local via Node.js (`node server.ts`, Node `22.x`). |
| `npm run preview` | Prévisualise le build `dist/` avec Vite. |

---

## 7. API REST

### Endpoints disponibles

1. **`GET /api/health`** : contrôle de disponibilité du backend (`200 OK`, `{ "status": "ok", "service": "artenova-design-prod" }`).
2. **`POST /api/generate-brand`** : centralise la génération d'identité visuelle pour les 4 modes (`brand`, `url`, `image`, `prompt`).

Exemple de requête :

```json
{
  "mode": "brand",
  "brandName": "ArtéNova",
  "sector": "Design & E-Commerce",
  "slogan": "MAISON DIGITALE",
  "style": "Luxe"
}
```

### Codes de statut et validation

- `200 OK` : identité visuelle structurée générée et normalisée.
- `400 Bad Request` : JSON malformé, mode inconnu, URL non publique/non HTTP(S), image invalide ou MIME non supporté.
- `405 Method Not Allowed` : méthode HTTP autre que `POST` sur `/api/generate-brand`.
- `413 Payload Too Large` : image dépassant `2,5 Mo` décodés ou requête dépassant `4 Mo`.
- `429 Too Many Requests` : dépassement du seuil anti-rafale (20 requêtes / minute / IP).
- `503 Service Unavailable` : clé `GEMINI_API_KEY` absente ou indisponibilité temporaire du modèle Gemini.

---

## 8. Déploiement sur Vercel

Le projet est configuré pour un déploiement direct sur Vercel (`vercel.json`) avec compilation statique dans `dist/` et exécution de l'API Express dans `api/index.ts`.

| Paramètre Vercel | Valeur |
|---|---|
| Framework Preset | `Vite` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Root Directory | `./` |
| Node.js Runtime | `22.x` |

### Procédure rapide (PowerShell)

```powershell
# 1. Vérifier le typage et le build
npm run lint
npm run build

# 2. Lier le projet et configurer la clé API
vercel link
vercel env add GEMINI_API_KEY preview
vercel env add GEMINI_API_KEY production

# 3. Déployer en Preview et tester avant toute mise en Production
vercel

# 4. Vérifier l'endpoint de santé sur l'URL Preview
Invoke-RestMethod -Uri "https://votre-preview.vercel.app/api/health"

# 5. Promouvoir en Production après validation
vercel --prod
```

Consultez le guide détaillé dans **[docs/VERCEL_DEPLOYMENT.md](docs/VERCEL_DEPLOYMENT.md)** pour la checklist complète post-déploiement et le dépannage.

---

## 9. Sécurité et bonnes pratiques

- Clé `GEMINI_API_KEY` conservée exclusivement côté serveur (`process.env.GEMINI_API_KEY`) ; `.env*` ignoré par `.gitignore`.
- Validation stricte du mode (`brand`, `url`, `image`, `prompt`), des longueurs de champs et des types MIME (`PNG`, `JPEG`, `WebP`).
- Filtrage en amont des URLs en mode `url` (`http://`/`https://` uniquement, blocage de `localhost`, IP privées RFC1918 et adresses de métadonnées).
- Plafonnement de charge utile (`4 Mo` JSON / `2,5 Mo` image décodée) compatible avec la limite de `4,5 Mo` de Vercel.
- En-têtes de sécurité (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cache-Control: no-store`) et sanitisation des messages d'erreur HTTP.
- Limiteur de débit en mémoire contre les appels abusifs.

---

## 10. Perspectives d'évolution

Plusieurs améliorations peuvent enrichir les prochaines versions :

- Création de comptes utilisateurs.
- Sauvegarde des identités visuelles.
- Historique des générations.
- Gestion de plusieurs projets de branding.
- Bibliothèque de ressources graphiques.
- Éditeur vectoriel plus avancé.
- Génération de documents PDF.
- Exportation de chartes graphiques professionnelles.
- Gestion des équipes et collaboration.
- Gestion des quotas et de la consommation de crédits IA.
- Intégration d'une base de données pour la persistance des projets.
- Amélioration de la sécurité et de la validation des contenus générés.

Ces fonctionnalités constituent des pistes d'évolution et ne sont pas présentées comme déjà implémentées.

---

## 11. Licence et utilisation

Ce projet est destiné à des fins d'apprentissage, de développement technique, d'expérimentation avec l'intelligence artificielle générative et de constitution d'un portfolio professionnel.

La licence définitive sera ajoutée avant toute publication sous licence spécifique.

Les dépendances et services tiers restent soumis à leurs propres conditions d'utilisation et licences.

---

## 12. Auteur et dépôt

**Organisation GitHub :** FullStackFlow-dev

**Projet :** ArtéNova Design Prod

**Dépôt officiel :**

https://github.com/FullStackFlow-dev/Artenova-Design-Prod

---

*ArtéNova Design Prod — Transforming Creative Visions into Visual Identities.*
