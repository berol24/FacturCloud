# ✅ Checklist Post-Déploiement

## 📋 Après avoir déployé les fichiers

### 1. Vérifier les fichiers sur le VPS

```bash
ssh root@groupe-10.glassworks-playground.fr
ls -la /var/www/myinvoice/myinvoice/
```

✅ Doit contenir : `index.html`, `main-*.js`, `styles-*.css`

---

### 2. Configurer Nginx

```bash
# Créer la config
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr

# Coller la configuration (voir APRES_DEPLOIEMENT.md)

# Activer
sudo ln -s /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr /etc/nginx/sites-enabled/

# Vérifier
sudo nginx -t

# Recharger
sudo systemctl reload nginx
```

---

### 3. Configurer SSL

```bash
sudo certbot --nginx -d app.groupe10.glassworks-playground.fr
```

---

### 4. Tester

Ouvrir : **https://app.groupe10.glassworks-playground.fr**

✅ Vérifier :
- [ ] Page se charge
- [ ] Pas d'erreurs console (F12)
- [ ] Certificat SSL valide (🔒)
- [ ] API fonctionne

---

## 🎯 Commandes rapides

```bash
# Vérifier les fichiers
ls -la /var/www/myinvoice/myinvoice/

# Vérifier Nginx
sudo nginx -t
sudo systemctl reload nginx

# Vérifier les logs
sudo tail -f /var/log/nginx/error.log
```

---

**Pour plus de détails, voir `APRES_DEPLOIEMENT.md`**
