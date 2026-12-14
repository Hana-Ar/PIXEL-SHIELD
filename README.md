# PIXEL SHIELD

### Cybersecurity Monitoring and Threat Detection Platform

PIXEL SHIELD est une plateforme de cybersécurité destinée à la surveillance des applications Web et des infrastructures réseau.

Elle permet de centraliser et d'analyser les logs, de détecter les comportements suspects, de gérer les alertes de sécurité et de contrôler les accès utilisateurs.

## Technologies utilisées

**Backend**
- Java 21
- Spring Boot
- Spring Security
- JWT
- Maven

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Base de données**
- MariaDB / MySQL

## Architecture du projet

- `pixelshield_backend/` : API REST et logique métier.
- `pixelshield_frontend/` : interface utilisateur.
- `database/` : script SQL de démonstration.

## Prérequis

- JDK 21
- Node.js et npm
- MariaDB ou MySQL
- Git

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/USERNAME/PIXEL-SHIELD.git
cd PIXEL-SHIELD
```

### 2. Préparer la base de données

Créer une base de données nommée `pixelshield`.

Importer le fichier :

`database/pixelshield_demo.sql`

La base de démonstration contient trois comptes :

- `demo_admin` : ADMIN
- `demo_analyst` : ANALYST
- `demo_user` : USER

Les mots de passe de démonstration sont communiqués séparément.

### 3. Configurer le backend

Les paramètres de connexion peuvent être définis avec les variables d'environnement suivantes :

- `DB_URL` : URL JDBC de la base de données.
- `DB_USERNAME` : utilisateur MariaDB.
- `DB_PASSWORD` : mot de passe MariaDB.
- `PIXELSHIELD_JWT_SECRET` : clé secrète JWT.

### 4. Lancer le backend

Dans le dossier `pixelshield_backend` :

```powershell
.\mvnw.cmd spring-boot:run
```

Backend : http://localhost:8080

### 5. Lancer le frontend

Dans un deuxième terminal, dans `pixelshield_frontend` :

```bash
npm install
npm run dev
```

Frontend : http://localhost:5173

## Fonctionnalités principales

- Authentification et gestion des accès par rôles.
- Tableau de bord de supervision.
- Consultation et analyse des logs.
- Détection et gestion des alertes.
- Gestion des utilisateurs.
- Surveillance de la sécurité.

## Démonstration

Vidéo de démonstration : à compléter.

## Projet stage d'initiation

PIXEL SHIELD