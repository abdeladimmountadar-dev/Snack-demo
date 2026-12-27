# Snack Demo — HTML / CSS / JavaScript

Version démo sans Firebase, Firestore, SQL ni backend.

## Lancer en local
Ouvrir `index.html` dans Chrome.

- Client : `index.html`
- Admin : `admin.html`
- Mot de passe démo Admin : `admin123`

## Publier sur GitHub Pages
1. Créer un dépôt GitHub.
2. Ajouter tous les fichiers de ce dossier à la racine du dépôt.
3. Ouvrir Settings → Pages.
4. Choisir Deploy from a branch → `main` → `/ (root)` → Save.

Liens après publication :
- Client : `https://USERNAME.github.io/REPO/`
- Admin : `https://USERNAME.github.io/REPO/admin.html`

## Important
Les commandes, changements de menu et avis sont enregistrés dans `localStorage`.
Ils sont visibles entre les pages Client et Admin dans le même navigateur et sur le même appareil.
Ils ne sont pas partagés entre les appareils ou navigateurs.

Le mot de passe `admin123` est uniquement pour une démonstration : il n'est pas une vraie protection de sécurité.
Pour un vrai client / lancement commercial, il faudra ajouter une authentification et une base de données sécurisée.
