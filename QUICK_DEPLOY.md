# 🚀 Guide Rapide de Déploiement

## ⚡ Déploiement Rapide (5 minutes)

### 1. Build Local
```bash
npm install
npm run build
```

### 2. Copie sur le VPS
```bash
rsync -avz --delete dist/ myinvoice@groupe10.glassworks-playground.fr:/var/www/myinvoice/
```

### 3. Recharger Nginx
```bash
ssh myinvoice@groupe10.glassworks-playground.fr "sudo systemctl reload nginx"
```

**C'est tout !** 🎉

---

## 📝 Configuration Initiale (Une seule fois)

### Sur le VPS

1. **Créer le répertoire** :
```bash
ssh myinvoice@groupe10.glassworks-playground.fr
sudo mkdir -p /var/www/myinvoice
sudo chown -R myinvoice:myinvoice /var/www/myinvoice
```

2. **Configurer Nginx** :
```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```
Copiez le contenu de `nginx.conf.example` dans ce fichier.

3. **Activer la configuration** :
```bash
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

4. **Configurer SSL** :
```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

---

## 🔄 Déploiement Automatique (CI/CD)

Le fichier `.gitlab-ci.yml` est déjà configuré !

1. **Ajouter la clé SSH dans GitLab** :
   - Settings > CI/CD > Variables
   - Ajoutez `SSH_PRIVATE_KEY` (votre clé privée SSH)

2. **Push sur master/main** :
   - Le build se lance automatiquement
   - Cliquez sur "Play" sur le job `deploy-frontend` pour déployer

---

## 🛠️ Script de Déploiement

Utilisez le script `deploy.sh` pour automatiser tout le processus :

```bash
chmod +x deploy.sh
./deploy.sh
```

---

## ⚠️ Important

- Votre API est configurée sur `https://groupe10.glassworks-playground.fr`
- En développement ET en production, l'application utilise cette même URL
- Assurez-vous que votre API est accessible et fonctionne correctement
- Testez l'application après chaque déploiement

Pour plus de détails, consultez `DEPLOY.md`.

