# ArtéNova Design Prod
### AI-Powered Visual Identity & Brand Design Studio

**ArtéNova Design Prod** est un studio de branding génératif assisté par intelligence artificielle, conçu pour créer, personnaliser et exporter des identités visuelles professionnelles.

La plateforme permet de transformer une idée, un nom de marque, un site web, une image d'inspiration ou une description créative en une identité visuelle structurée comprenant des concepts de logos, des palettes chromatiques, des associations typographiques et des supports de présentation.

L'objectif est de simplifier le processus de création d'une identité de marque tout en offrant une expérience de personnalisation visuelle avancée.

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

Le projet repose sur une architecture web composée d'une interface React, d'un serveur Express et d'une intégration avec Google Gemini.

### Architecture générale

```text
ArtéNova Design Prod
│
├── Frontend
│   ├── React 19
│   ├── TypeScript
│   ├── Tailwind CSS 4
│   ├── Vite
│   ├── Lucide React
│   └── Motion
│
├── Backend
│   ├── Node.js
│   ├── Express.js
│   ├── Google GenAI SDK
│   ├── Gemini API
│   └── REST API
│
├── Generation Engine
│   ├── Brand Generation
│   ├── Website Analysis
│   ├── Image Analysis
│   └── Prompt-Based Generation
│
└── Export Engine
    ├── SVG Generator
    ├── PNG Renderer
    ├── Favicon Generator
    └── Brand Kit ZIP Generator
```

### Flux de génération

```text
Utilisateur
    │
    ▼
Interface React
    │
    ▼
Brand Generator
    │
    ▼
POST /api/generate-brand
    │
    ▼
Express Backend
    │
    ▼
Google Gemini API
    │
    ▼
Génération structurée JSON
    │
    ▼
Validation et normalisation
    │
    ▼
Interface de personnalisation
    │
    ▼
Exportation des ressources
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
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── ArtNovaLogo.tsx
│   │   ├── BrandGeneratorBar.tsx
│   │   ├── BrandMockups.tsx
│   │   └── BrandVariations.tsx
│   │
│   ├── types/
│   │   └── brand.ts
│   │
│   ├── utils/
│   │   └── exportLogo.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── bun.lock
├── server.ts
├── tsconfig.json
├── vite.config.ts
│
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

Créer un fichier `.env` à la racine du projet.

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

APP_URL="http://localhost:3000"

PORT=3000
```

Variables :

| Variable | Description |
|---|---|
| GEMINI_API_KEY | Clé API utilisée pour les requêtes Google Gemini. |
| APP_URL | URL de l'application. |
| PORT | Port d'écoute du serveur Express. |

**Important :** la clé API doit rester exclusivement côté serveur. Ne jamais l'exposer dans le code frontend ou dans un dépôt Git public.

### 6.4. Lancer le projet

Avec npm :

```bash
npm run dev
```

Avec Bun :

```bash
bun run dev
```

Le serveur démarre sur :

```text
http://localhost:3000
```

### 6.5. Compiler le projet

```bash
npm run build
```

### 6.6. Vérifier le typage TypeScript

```bash
npm run lint
```

---

## 7. API REST

### Endpoint disponible

**POST `/api/generate-brand`**

Cet endpoint centralise les requêtes de génération d'identités visuelles.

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

Les quatre modes disponibles sont :

```text
brand
url
image
prompt
```

### Réponse

L'API retourne une structure JSON contenant notamment :

```json
{
  "brandName": "ArtéNova",
  "subtitle": "DESIGN STUDIO",
  "tagline": "Identité architecturale et présence digitale.",
  "sector": "Design & E-Commerce",
  "styleKey": "luxe",
  "fontPairId": "cormorant-jakarta",
  "palette": {
    "name": "Obsidienne & Or",
    "lightBg": "#F6F4EF",
    "lightInk": "#141413",
    "darkBg": "#121214",
    "darkInk": "#F6F4EF",
    "accent": "#C29B57"
  },
  "concepts": [],
  "brandStory": "Une identité construite autour de proportions géométriques."
}
```

Les valeurs ci-dessus illustrent le format de réponse attendu.

---

## 8. Sécurité et bonnes pratiques

Le projet utilise une clé API externe pour accéder aux services d'intelligence artificielle.

Quelques règles essentielles :

- Conserver les clés API dans les variables d'environnement.
- Ne jamais versionner le fichier `.env`.
- Utiliser `.env.example` comme modèle de configuration.
- Éviter de transmettre des informations sensibles dans les prompts.
- Vérifier les entrées utilisateur côté serveur.
- Limiter les requêtes et contrôler les coûts associés à l'API Gemini.
- Mettre en place une validation renforcée des URL externes.
- Configurer des protections contre les abus de l'API.

---

## 9. Perspectives d'évolution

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

## 10. Licence et utilisation

Ce projet est destiné à des fins d'apprentissage, de développement technique, d'expérimentation avec l'intelligence artificielle générative et de constitution d'un portfolio professionnel.

La licence définitive sera ajoutée avant toute publication sous licence spécifique.

Les dépendances et services tiers restent soumis à leurs propres conditions d'utilisation et licences.

---

## 11. Auteur et dépôt

**Organisation GitHub :** FullStackFlow-dev

**Projet :** ArtéNova Design Prod

**Dépôt officiel :**

https://github.com/FullStackFlow-dev/Artenova-Design-Prod

---

*ArtéNova Design Prod — Transforming Creative Visions into Visual Identities.*
