# La Ligue — Plateforme de tournois e-sport

Projet réalisé dans le cadre du module **I426** (projet P_DEV-426).

## 🎯 Objectif du projet

**La Ligue** est une plateforme web qui permet d'organiser et de suivre des tournois e-sport.

- **Joueurs** : créer un compte, créer ou rejoindre une équipe (capitaine, invitations, membres), puis inscrire l'équipe à un tournoi.
- **Administrateurs** : créer des jeux et des tournois, accepter ou refuser les inscriptions, générer le bracket à élimination directe, saisir les scores en direct, gérer les forfaits et les matchs à rejouer.
- **Spectateurs** : suivre le bracket en temps réel et **pronostiquer le vainqueur des matchs** avant leur début pour gagner des points (3 points par bon pronostic).

> Les pronostics sont un **jeu à points** : aucun argent réel n'est en jeu.

## 🧱 Technologies

| Partie | Technologies |
|---|---|
| Backend (`backend/`) | AdonisJS (TypeScript), Lucid ORM, MySQL, authentification par jetons d'accès |
| Frontend (`frontend/`) | Vue 3, Vite, TypeScript, Pinia, Vue Router, Tailwind CSS, Axios |
| Tests d'API | Collection [Bruno](https://www.usebruno.com/) dans `backend/Esports/` |

## ✅ Prérequis

- **Node.js** 22.18 ou plus (ou 24.12 et plus, recommandé) et npm
- **Un serveur MySQL** accessible (installation locale ou conteneur Docker)
- **Git**

## 🚀 Démarrer le projet

### 1. Cloner le dépôt

```bash
git clone <url-du-depot>
cd newEsportLeague
```

### 2. Créer la base de données

Créez une base MySQL vide, par exemple `db_esports`.

### 3. Configurer et lancer le backend

```bash
cd backend
npm i
cp .env.example .env
node ace generate:key
```

Complétez le fichier `.env` avec les informations de votre base MySQL :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_DATABASE=db_esports
```

Créez les tables, puis remplissez la base avec les données de démonstration :

```bash
node ace migration:run
node ace db:seed
```

> ⚠️ Les seeders sont prévus pour une base **vide**. Pour repartir de zéro, utilisez
> `node ace migration:fresh --seed`. Attention : cette commande **efface toutes les données**.

Démarrez l'API :

```bash
npm run dev
```

L'API est disponible sur <http://localhost:3333/api/v1>.

### 4. Lancer le frontend

Dans un **deuxième terminal** :

```bash
cd frontend
npm i
npm run dev
```

Le site est disponible sur <http://localhost:5173>.

Par défaut, le frontend appelle l'API sur `http://localhost:3333/api/v1`.
Pour changer cette adresse, créez un fichier `frontend/.env` :

```env
VITE_API_BASE_URL=http://localhost:3333/api/v1
```

## 👤 Comptes de démonstration

Ces comptes sont créés par `node ace db:seed`. Le mot de passe est **`Test1234!`** pour tous les comptes.

| Rôle | E-mail |
|---|---|
| Administrateur | `alex@example.com` |
| Utilisateur | `lucas@example.com`, `emma@example.com`, `sarah@example.com`, … |

## 🛠️ Commandes utiles

| Dossier | Commande | Rôle |
|---|---|---|
| `backend` | `npm run dev` | Démarrer l'API avec rechargement automatique |
| `backend` | `node ace migration:run` | Appliquer les nouvelles migrations |
| `backend` | `npm run typecheck` | Vérifier les types TypeScript |
| `backend` | `npm run lint` | Analyser le code avec ESLint |
| `frontend` | `npm run dev` | Démarrer le site en développement |
| `frontend` | `npm run build` | Vérifier les types et compiler pour la production |
| `frontend` | `npm run preview` | Prévisualiser la version compilée |

## 📁 Structure

```
newEsportLeague/
├── backend/            API AdonisJS
│   ├── app/            contrôleurs, modèles, services, validateurs, middlewares
│   ├── database/       migrations et seeders
│   ├── start/routes.ts routes de l'API
│   └── Esports/        collection Bruno pour tester l'API
├── frontend/           application Vue 3
│   └── src/            vues, composants, services API, stores Pinia
├── ADMINISTRATION.md   fonctionnement détaillé de l'espace administration
└── DOD.md              Definition of Done de l'équipe
```

## 📌 Organisation du travail

- Une user story n'est développée que si elle est dans le **Sprint Backlog**.
- Chaque tâche est committée individuellement et poussée sur une branche dédiée.
- Une fonctionnalité est terminée quand elle respecte la [Definition of Done](DOD.md).