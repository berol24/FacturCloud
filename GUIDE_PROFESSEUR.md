# 📚 Guide selon les Instructions du Professeur

## 🎯 Objectif

Déployer le frontend Angular sur le VPS selon les instructions exactes du professeur.

---

## 📦 ÉTAPE 1 : Build de production

### 1.1 Vérifier les variables d'environnement

**Important :** Avant de builder, vérifiez `src/environments/environment.prod.ts` :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://groupe10.glassworks-playground.fr'  // URL de votre API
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

**Note importante :** Le professeur indique `/var/www/myinvoice` (pas `/var/www/myinvoice/myinvoice`)

⚠️ **Si vous avez une erreur "Permission denied"**, voir les solutions ci-dessous.

---

## ⚙️ ÉTAPE 3 : Configuration Nginx

### 3.1 Se connecter au VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
```

### 3.2 Créer la configuration Nginx

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

### 3.3 Coller cette configuration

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

Vous devriez voir : `nginx: configuration file /etc/nginx/nginx.conf test is successful`

### 3.5 Recharger Nginx

```bash
sudo systemctl reload nginx
```

---

## 🔒 ÉTAPE 4 : Configurer SSL avec Certbot

### 4.1 Générer les certificats SSL

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

Certbot va :
- Générer les certificats SSL
- Modifier automatiquement la configuration Nginx pour inclure SSL

### 4.2 Vérifier le renouvellement automatique

```bash
sudo certbot renew --dry-run
```

---

## ✅ ÉTAPE 5 : Vérifier le déploiement

### 5.1 Tester dans le navigateur

Ouvrez : **https://app.groupe10.glassworks-playground.fr**

### 5.2 Vérifications

- [ ] ✅ La page se charge
- [ ] ✅ Pas d'erreurs dans la console (F12)
- [ ] ✅ Le certificat SSL est valide (cadenas vert)
- [ ] ✅ L'API fonctionne

---

## 🔄 ÉTAPE 6 : Automatiser avec CI/CD (Optionnel)

Une fois que le déploiement manuel fonctionne, vous pouvez automatiser avec GitLab CI/CD.

### 6.1 Vérifier que vous avez un runner GitLab

Dans GitLab : **Settings > CI/CD > Runners**

Si vous avez un runner disponible, le pipeline `.gitlab-ci.yml` que nous avons créé fonctionnera automatiquement.

### 6.2 Le pipeline fait automatiquement

1. **Build** : `npm run build`
2. **Deploy** : Copie les fichiers vers `/var/www/myinvoice/` avec `scp` ou `rsync`

---

## 🐛 Solutions aux problèmes courants

### Problème : "Permission denied" avec SCP

**Solution 1 : Utiliser WinSCP (interface graphique)**

1. Télécharger WinSCP : https://winscp.net/eng/download.php
2. Se connecter avec SFTP
3. Transférer les fichiers manuellement

**Solution 2 : Demander à votre professeur**

Votre clé SSH doit être ajoutée au serveur par l'administrateur.

### Problème : Les fichiers ne se chargent pas

```bash
# Vérifier les permissions
sudo chown -R www-data:www-data /var/www/myinvoice
sudo chmod -R 755 /var/www/myinvoice

# Vérifier les logs
sudo tail -f /var/log/nginx/error.log
```

### Problème : Erreur 404 sur les routes Angular

Vérifiez que votre configuration Nginx contient bien :
```nginx
location / {
  index index.html;
  try_files $uri $uri/ /index.html;
}
```

---

## 📝 Checklist complète

- [ ] ✅ Variables d'environnement configurées (`environment.prod.ts`)
- [ ] ✅ Build réussi (`npm run build`)
- [ ] ✅ Fichiers copiés vers `/var/www/myinvoice/` sur le VPS
- [ ] ✅ Configuration Nginx créée et activée
- [ ] ✅ Certificats SSL générés (certbot)
- [ ] ✅ Nginx rechargé
- [ ] ✅ Application accessible sur https://app.groupe10.glassworks-playground.fr
- [ ] ✅ CI/CD configuré (optionnel)

---

## 🎯 Commandes rapides

```powershell
# 1. Builder
npm run build

# 2. Copier vers le VPS
cd dist\myinvoice\browser
scp -r * root@groupe-10.glassworks-playground.fr:/var/www/myinvoice/
```

```bash
# 3. Sur le VPS - Configurer Nginx
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
# (coller la config)

sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 4. SSL
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

---

## 🎉 C'est terminé !

Votre application est maintenant déployée selon les instructions du professeur ! 🚀
