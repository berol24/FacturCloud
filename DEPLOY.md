# Guide de déploiement - Frontend Angular

## 📋 Prérequis

- Application Angular buildée en mode production (`npm run build`)
- Accès SSH au VPS
- Nginx configuré avec SSL (déjà fait)

## 🚀 Déploiement

### Option 1 : Déploiement manuel avec SCP (depuis Windows)

1. **Depuis votre machine Windows**, copiez les fichiers vers le VPS :

```powershell
# Naviguer vers le dossier de build
cd "C:\Users\berol\OneDrive\Documents\COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB\TP-ensemble\sur-github\myinvoice\dist\myinvoice\browser"

# Copier tous les fichiers vers le VPS
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

**OU** si vous préférez utiliser `rsync` (plus efficace) :

```powershell
# Installer rsync pour Windows (via WSL ou Git Bash)
# Ou utiliser WinSCP en mode graphique

# Avec WSL (si installé) :
wsl rsync -avz --delete ./ root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/myinvoice/
```

### Option 2 : Déploiement depuis le VPS (recommandé)

1. **Connectez-vous au VPS** :

```bash
ssh root@groupe-10.glassworks-playground.fr
```

2. **Créez un répertoire temporaire et téléchargez les fichiers** :

```bash
# Créer un répertoire temporaire
mkdir -p /tmp/myinvoice-deploy
cd /tmp/myinvoice-deploy

# Télécharger les fichiers depuis votre machine (vous devrez utiliser un outil comme WinSCP ou FileZilla)
# OU utiliser git si votre code est sur un dépôt
```

3. **Copiez les fichiers vers le répertoire de production** :

```bash
# Vider le répertoire actuel (sauvegarder d'abord si nécessaire)
sudo rm -rf /var/www/myinvoice/myinvoice/*

# Copier les nouveaux fichiers
sudo cp -r /tmp/myinvoice-deploy/* /var/www/myinvoice/myinvoice/

# Ajuster les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
```

### Option 3 : Utiliser Git (si votre code est versionné)

1. **Sur le VPS**, clonez ou mettez à jour le dépôt :

```bash
ssh root@groupe-10.glassworks-playground.fr

# Si le dépôt n'existe pas encore
cd /tmp
git clone <votre-repo-url> myinvoice-temp
cd myinvoice-temp

# Installer les dépendances et builder
npm install
npm run build

# Copier les fichiers buildés
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice

# Nettoyer
cd ~
rm -rf /tmp/myinvoice-temp
```

## ✅ Vérification

1. **Vérifiez que les fichiers sont bien présents** :

```bash
ls -la /var/www/myinvoice/myinvoice/
```

Vous devriez voir :
- `index.html`
- `main-*.js`
- `styles-*.css`
- `favicon.ico`
- Et autres fichiers statiques

2. **Vérifiez la configuration Nginx** :

```bash
sudo nginx -t
```

3. **Rechargez Nginx** :

```bash
sudo systemctl reload nginx
```

4. **Testez l'application** :

Ouvrez votre navigateur et allez sur : `https://app.groupe10.glassworks-playground.fr`

## 🔄 Mise à jour future

Pour mettre à jour l'application :

1. **Localement** : `npm run build`
2. **Copiez les fichiers** depuis `dist/myinvoice/browser/` vers `/var/www/myinvoice/myinvoice/` sur le VPS
3. **Rechargez Nginx** : `sudo systemctl reload nginx`

## 📝 Notes importantes

- Les fichiers doivent être dans `/var/www/myinvoice/myinvoice/` (pas directement dans `/var/www/myinvoice/`)
- L'application Angular appelle directement l'API à `https://groupe10.glassworks-playground.fr` (pas de proxy Nginx nécessaire)
- Assurez-vous que les permissions sont correctes (`myinvoice:myinvoice`)
