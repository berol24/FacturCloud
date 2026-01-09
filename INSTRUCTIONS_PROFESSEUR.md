# 📋 Instructions du Professeur - Guide Complet

## 🎯 Objectif

Déployer le frontend Angular selon les instructions exactes du professeur.

---

## 📦 ÉTAPE 1 : Build

### 1.1 Vérifier les variables d'environnement

**CRUCIAL :** Avant de builder, vérifiez `src/environments/environment.prod.ts` :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://groupe10.glassworks-playground.fr'  // URL de votre API de production
};
```

### 1.2 Builder l'application

```powershell
npm run build
```

✅ **Résultat :** Les fichiers sont dans `dist/myinvoice/browser/`

---

## 📤 ÉTAPE 2 : Copier les fichiers avec SCP

### 2.1 Se placer dans le dossier de build

```powershell
cd dist\myinvoice\browser
```

### 2.2 Copier vers le VPS

```powershell
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/
```

**Important :** Le chemin est `/var/www/myinvoice/` (pas `/var/www/myinvoice/myinvoice/`)

⚠️ **Si erreur "Permission denied"** :
- Utilisez WinSCP (voir ci-dessous)
- OU demandez à votre professeur d'ajouter votre clé SSH

---

## ⚙️ ÉTAPE 3 : Configuration Nginx

### 3.1 Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 3.2 Créer la configuration

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 3.3 Coller cette configuration exacte

```nginx
server {
    listen *:443;
    server_name app.groupe10.glassworks-playground.fr;

    root /var/www/myinvoice;
 
    location / {
      index index.html;
      try_files $uri $uri/ /index.html;
    }
}
```

**Sauvegarder :** `Ctrl + O`, `Entrée`, `Ctrl + X`

### 3.4 Activer le site

```bash
# Créer le lien symbolique
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/

# Vérifier la configuration
sudo nginx -t
```

### 3.5 Recharger Nginx

```bash
sudo systemctl reload nginx
```

---

## 🔒 ÉTAPE 4 : Certificats SSL avec Certbot

### 4.1 Générer les certificats

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

Certbot va automatiquement :
- Générer les certificats SSL
- Modifier la configuration Nginx pour inclure SSL

---

## ✅ ÉTAPE 5 : Vérifier

### 5.1 Tester dans le navigateur

Ouvrez : **https://app.groupe10.glassworks-playground.fr**

### 5.2 Vérifications

- [ ] ✅ La page se charge
- [ ] ✅ Pas d'erreurs console (F12)
- [ ] ✅ Certificat SSL valide (🔒)
- [ ] ✅ API fonctionne

---

## 🔄 ÉTAPE 6 : Automatiser avec CI/CD (Optionnel)

Une fois que le déploiement manuel fonctionne, automatisez avec GitLab CI/CD.

### 6.1 Vérifier les runners

Dans GitLab : **Settings > CI/CD > Runners**

Si un runner est disponible, le pipeline `.gitlab-ci.yml` fonctionnera automatiquement.

### 6.2 Le pipeline fait

1. **Build** : `npm run build` dans un runner GitLab
2. **Deploy** : Copie les fichiers vers `/var/www/myinvoice/` avec `scp`

---

## 🐛 Solution si SCP ne fonctionne pas

### Utiliser WinSCP (Interface graphique)

1. **Télécharger WinSCP** : https://winscp.net/eng/download.php

2. **Se connecter** :
   - Protocole : SFTP
   - Hôte : `groupe-10.glassworks-playground.fr`
   - Utilisateur : `root`
   - Utiliser votre clé SSH ou mot de passe

3. **Transférer les fichiers** :
   - **Côté gauche** : `dist\myinvoice\browser`
   - **Côté droit** : `/var/www/myinvoice`
   - Glisser-déposer tous les fichiers

---

## 📝 Checklist Complète

- [ ] ✅ Variables d'environnement configurées (`environment.prod.ts`)
- [ ] ✅ Build réussi (`npm run build`)
- [ ] ✅ Fichiers copiés vers `/var/www/myinvoice/` sur le VPS
- [ ] ✅ Configuration Nginx créée et activée
- [ ] ✅ Certificats SSL générés (certbot)
- [ ] ✅ Nginx rechargé
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ CI/CD configuré (optionnel)

---

## 🎯 Commandes Rapides

### Sur Windows (PowerShell)

```powershell
# 1. Builder
npm run build

# 2. Copier vers le VPS
cd dist\myinvoice\browser
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/
```

### Sur le VPS (SSH)

```bash
# 3. Configurer Nginx
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
# (coller la config du professeur)

sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 4. SSL
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

---

## 🎉 C'est terminé !

Votre application est maintenant déployée selon les instructions du professeur ! 🚀
