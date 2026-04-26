# OUTRENOIR — Boutique en ligne de luxe

Site e-commerce haut de gamme pour la marque de mode parisienne **OUTRENOIR**.

## Stack technique

- **Framework** : Next.js 14 (App Router) + TypeScript
- **Style** : Tailwind CSS + Framer Motion
- **Base de données** : PostgreSQL 16 + Prisma ORM
- **Auth** : NextAuth.js v4 (JWT)
- **État** : Zustand (panier persistant)
- **Docker** : PostgreSQL + app Next.js + migration automatique

---

## Lancement rapide avec Docker

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et lancé

### 1. Cloner et configurer
```bash
git clone <repo>
cd outrenoir
cp .env.example .env
```

### 2. Lancer avec Docker Compose
```bash
docker-compose up --build
```

L'application sera disponible sur **http://localhost:3000**

La migration et le seed sont exécutés automatiquement au premier lancement.

---

## Lancement local (sans Docker)

### Prérequis
- Node.js 20+
- PostgreSQL 16 local

### Installation
```bash
npm install
cp .env.example .env
# Modifier DATABASE_URL dans .env
```

### Base de données
```bash
npm run db:push        # Créer le schéma
npm run db:seed        # Peupler les données
npm run db:studio      # Ouvrir Prisma Studio
```

### Développement
```bash
npm run dev
```

---

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@outrenoir.com` | `Admin@Outrenoir2024!` |
| Client | `sophie.martin@email.com` | `Password123!` |
| Client | `alexandre.dupont@email.com` | `Password123!` |

---

## Structure du projet

```
src/
├── app/                    # Pages (App Router)
│   ├── (auth)/             # Connexion / Inscription
│   ├── admin/              # Dashboard admin
│   ├── boutique/           # Listing produits + fiche produit
│   ├── checkout/           # Tunnel de commande
│   ├── compte/             # Espace client
│   ├── panier/             # Panier
│   └── api/                # Routes API
├── components/
│   ├── admin/              # Composants back-office
│   ├── cart/               # CartDrawer
│   ├── home/               # Sections page d'accueil
│   ├── layout/             # Header, Footer, MobileMenu
│   ├── product/            # Galerie, infos produit
│   ├── providers/          # SessionProvider
│   ├── shop/               # ProductCard, ProductFilters
│   └── ui/                 # Button, Input, Badge, Loader, Modal
├── lib/                    # prisma.ts, auth.ts, utils.ts
├── store/                  # cartStore.ts (Zustand)
└── types/                  # Types TypeScript globaux
prisma/
├── schema.prisma           # 17 modèles de données
└── seed.ts                 # 20 produits, 4 utilisateurs, 3 commandes
```

---

## Pages disponibles

| URL | Description |
|-----|-------------|
| `/` | Page d'accueil avec hero parallax |
| `/boutique` | Catalogue avec filtres avancés |
| `/boutique/[slug]` | Fiche produit détaillée |
| `/panier` | Panier d'achats |
| `/checkout` | Tunnel de commande |
| `/connexion` | Authentification |
| `/inscription` | Création de compte |
| `/compte` | Espace client |
| `/compte/commandes` | Historique des commandes |
| `/admin` | Dashboard administrateur |
| `/admin/produits` | Gestion des produits |
| `/admin/commandes` | Gestion des commandes |
| `/admin/utilisateurs` | Gestion des utilisateurs |

---

## Variables d'environnement

```env
DATABASE_URL=postgresql://outrenoir:outrenoir_secret@localhost:5432/outrenoir_db
NEXTAUTH_SECRET=<clé-secrète-32-caractères>
NEXTAUTH_URL=http://localhost:3000
```

---

## Design system

**Palette :**
- `noir` #0A0A0A — fond principal
- `anthracite` #1E1E1E — surfaces
- `or` #C9A97A — accent doré
- `blanc` #FAFAF8 — texte

**Typographie :**
- Titres : Cormorant Garamond (serif)
- Corps : Inter (sans-serif)

---

## Scripts utiles

```bash
npm run dev              # Serveur de développement
npm run build            # Build production
npm run db:studio        # Interface visuelle Prisma
npm run db:seed          # Réinitialiser les données de démo
docker-compose down -v   # Supprimer les volumes Docker
```
