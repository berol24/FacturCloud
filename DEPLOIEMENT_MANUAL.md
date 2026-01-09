# 🚀 Déploiement Manuel (Sans CI/CD)

## 🎯 Si GitLab CI/CD n'est pas disponible

Voici comment déployer manuellement sans runner GitLab.

---

## 📦 Méthode 1 : Builder localement + WinSCP

### 1.1 Builder sur votre machine Windows

```powershell
# Dans PowerShell, depuis le dossier myinvoice
npm run build
```

### 1.2 Vérifier le build

```powershell
# Vérifier que les fichiers sont là
dir dist\myinvoice\browser\
```

Vous devriez voir `index.html` et les autres fichiers.

### 1.3 Télécharger WinSCP

https://winscp.net/eng/download.php

### 1.4 Se connecter au VPS

Dans WinSCP :
- **Protocole :** SFTP
- **Hôte :** `groupe-10.glassworks-playground.fr`
- **Utilisateur :** `root`
- **Mot de passe :** (si vous l'avez)
- **OU** Utiliser votre clé SSH : Paramètres > SSH > Clé privée

### 1.5 Transférer les fichiers

1. **Côté gauche (local) :** Naviguer vers `dist\myinvoice\browser`
2. **Côté droit (serveur) :** Naviguer vers `/var/www/myinvoice/myinvoice`
3. **Sélectionner tous les fichiers** à gauche (Ctrl+A)
4. **Glisser-déposer** vers la droite
5. **Remplacer** les fichiers existants

### 1.6 Ajuster les permissions (via WinSCP terminal)

Dans WinSCP, ouvrir un terminal et exécuter :

```bash
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## 📦 Méthode 2 : Git sur le VPS (si vous avez accès SSH)

### 2.1 Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 2.2 Cloner et builder

```bash
mkdir -p /tmp/myinvoice-deploy
cd /tmp/myinvoice-deploy
git clone https://gitlab.mt.glassworks.tech/bertino/myinvoice.git .

# Installer Node.js si nécessaire
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Installer les dépendances
npm install

# Builder
npm run build

# Déployer
sudo rm -rf /var/www/myinvoice/myinvoice/*
sudo cp -r dist/myinvoice/browser/* /var/www/myinvoice/myinvoice/
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

## 📦 Méthode 3 : Désactiver temporairement CI/CD

Si vous voulez garder le code mais désactiver CI/CD :

### 3.1 Modifier `.gitlab-ci.yml`

Ajoutez `when: manual` à tous les jobs ou commentez-les :

```yaml
# build:
#   stage: build
#   ...
```

### 3.2 OU créer un fichier `.gitlab-ci.yml` vide

```yaml
# CI/CD désactivé - Déploiement manuel
```

---

## ✅ Après le déploiement

Voir `APRES_DEPLOIEMENT.md` pour :
- Configurer Nginx
- Configurer SSL
- Tester l'application

---

## 🎯 Recommandation

**Utilisez la Méthode 1 (WinSCP)** si :
- ✅ Vous n'avez pas accès SSH
- ✅ Vous voulez une méthode simple et visuelle
- ✅ Vous avez déjà builder localement

**Utilisez la Méthode 2 (Git sur VPS)** si :
- ✅ Vous avez accès SSH
- ✅ Vous préférez tout faire sur le serveur
