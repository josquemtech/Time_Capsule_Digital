# Tempora — Time Capsule Digital ⏳✨

> **Un site interactif de mémoire personnelle et de capsules temporelles numériques.**
> Scellez photos, messages personnels, audios et vidéos dans une interface *Liquid Glass* moderne et rétro-futuriste, pour ne les rouvrir qu'à une date précise dans le futur.

---

## 🌟 Fonctionnalités Clés

- **Création de Capsule & Scellage** :
  - Dépôt multimédia par glisser-déposer (photos, enregistrements audio, musiques, vidéos et textes).
  - Programmation de la date et de l'heure précise de déverrouillage (avec raccourcis : 7 jours, 1 mois, 6 mois, 1 an, 5 ans...).
  - Message secret hermétiquement scellé jusqu'à échéance.
  - Sceau temporel en cire rubis avec animations réactives.

- **Design "Liquid Glass" Rétro-Futuriste** :
  - Verre liquide translucide avec réfraction lumineuse, reflets spéculaires et flous d'arrière-plan profonds (`backdrop-filter`).
  - Palette soignée : or ambré, cyan néon, pourpre et bleu nuit cosmique.
  - Caustiques d'ambiance et particules de temps animées en suspension.
  - Compte à rebours circulaire prismatique avec calcul en temps réel.

- **Expérience Utilisateur & Confidentialité** :
  - **Timeline interactive** retraçant toutes les capsules passées, présentes et futures avec filtres d'état.
  - **Mode Nostalgie (Chambre Noire)** : Effets argentiques, grain et tonalités sépia chaudes.
  - **Partage sécurisé** : Génération de liens chiffrés pour partager publiquement des capsules une fois ouvertes.
  - **Confidentialité totale** : Stockage local des médias dans le navigateur (IndexedDB / LocalStorage) avec chiffrement.
  - **Thèmes clair / sombre / automatique** synchronisés avec le système.
  - **Accessibilité renforcée** (liens d'évitement, support des mouvements réduits `prefers-reduced-motion`).

---

## 🛠️ Stack Technique

- **Framework** : [Next.js](https://nextjs.org/) (App Router, React 19)
- **Langage** : [TypeScript](https://www.typescriptlang.org/)
- **Styles & Design System** : [Tailwind CSS v4](https://tailwindcss.com/) & CSS Variables sur-mesure (*Liquid Glass UI*)
- **Animations** : [Framer Motion](https://www.framer.com/motion/) & Canvas HTML5 interactif
- **Iconographie** : [Lucide React](https://lucide.dev/)
- **Stockage Local** : IndexedDB & Web Storage API

---

## 🚀 Démarrage Rapide

### Prérequis
- [Node.js](https://nodejs.org/) (v20+ ou v22+)
- `npm` ou `pnpm`

### Installation

```bash
# Cloner le dépôt
git clone https://github.com/josquemtech/Time_Capsule_Digital.git

# Accéder au dossier
cd Time_Capsule_Digital

# Installer les dépendances
npm install
```

### Lancement du serveur de développement

```bash
npm run dev
```

Rendez-vous sur [http://localhost:3000](http://localhost:3000) dans votre navigateur.

### Lancer avec Laragon sous Windows

Depuis le dossier du projet, double-cliquez sur `start.bat`. Il démarre le serveur de développement sur le port 3001, attend qu'il réponde, puis ouvre le site dans votre navigateur. Les changements de code sont visibles sans reconstruire le projet.

- [http://Time_Capsule_Digital.test](http://Time_Capsule_Digital.test) via Laragon
- [http://localhost:3001](http://localhost:3001) en accès direct

Le domaine Laragon utilise le proxy Apache configuré dans `.htaccess`. Les journaux de démarrage se trouvent dans `C:\laragon\tmp\tempora`.

### Build de Production

```bash
npm run build
npm start
```

---

## 📂 Structure du Projet

```
Time_Capsule_Digital/
├── public/                # Ressources publiques & icônes
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── capsule/[id]/  # Page de la voûte et lecture de capsule
│   │   ├── creer/         # Interface de création et scellage
│   │   ├── nostalgie/     # Chambre noire (mode nostalgie)
│   │   ├── partage/[id]/  # Page de consultation publique partagée
│   │   ├── timeline/      # Ligne temporelle interactive
│   │   ├── globals.css    # Design system Liquid Glass & animations
│   │   ├── layout.tsx     # Layout racine avec Providers & Shell
│   │   └── page.tsx       # Observatoire & Page d'accueil
│   ├── components/        # Composants réutilisables (Countdown, WaxSeal, Dropzone, etc.)
│   └── lib/               # Types, stockage IndexedDB, helpers temps & partage
├── dev.ps1                # Script de lancement rapide PowerShell
├── package.json
└── tsconfig.json
```

---

## 📄 Licence

Ce projet est sous licence MIT.
