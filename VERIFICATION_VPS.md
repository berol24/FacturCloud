# Guide de vérification et correction des erreurs 403

## Problème : Erreurs 403 Forbidden pour les images

Les erreurs 403 indiquent que Nginx ne peut pas lire les fichiers à cause de permissions incorrectes.

## Solution rapide

### Option 1 : Exécuter le script de correction

1. **Copier le script sur le VPS** :
```bash
# Depuis votre machine locale
scp fix-images-permissions.sh root@163.172.177.85:/tmp/
```

2. **Se connecter au VPS** :
```bash
ssh root@163.172.177.85
```

3. **Exécuter le script** :
```bash
chmod +x /tmp/fix-images-permissions.sh
bash /tmp/fix-images-permissions.sh
```

### Option 2 : Commandes manuelles

Connectez-vous au VPS et exécutez ces commandes :

```bash
ssh root@163.172.177.85

# 1. Corriger le propriétaire
sudo chown -R myinvoice:myinvoice /var/www/myinvoice

# 2. Corriger les permissions des dossiers (755)
sudo find /var/www/myinvoice -type d -exec chmod 755 {} \;

# 3. Corriger les permissions des fichiers (644)
sudo find /var/www/myinvoice -type f -exec chmod 644 {} \;

# 4. Vérifier spécifiquement assets/images
sudo chmod 755 /var/www/myinvoice/assets/images
sudo chown myinvoice:myinvoice /var/www/myinvoice/assets/images
sudo find /var/www/myinvoice/assets/images -type f -exec chmod 644 {} \;

# 5. Vérifier la configuration Nginx
sudo nginx -t

# 6. Recharger Nginx
sudo systemctl reload nginx

# 7. Vérifier les fichiers
ls -la /var/www/myinvoice/assets/images/
```

## Vérification de la configuration Nginx

Vérifiez que votre configuration Nginx est correcte :

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

La configuration doit ressembler à ceci :

```nginx
server {
    listen *:443 ssl http2;
    server_name app.groupe10.glassworks-playground.fr;
    root /var/www/myinvoice;

    # Configuration SSL
    ssl_certificate /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.groupe10.glassworks-playground.fr/privkey.pem;

    # IMPORTANT : Ce bloc doit être AVANT location /
    location ~* \.(png|jpg|jpeg|gif|ico|svg|css|js|woff|woff2|ttf|eot)$ {
        root /var/www/myinvoice;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
        try_files $uri =404;
    }

    # Configuration principale
    location / {
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

## Test après correction

Depuis votre machine locale, testez :

```bash
curl -I https://app.groupe10.glassworks-playground.fr/assets/images/image_dashboard1.png
```

Vous devriez recevoir un `200 OK` au lieu de `403 Forbidden`.

## Vérification des logs Nginx

Si le problème persiste, vérifiez les logs :

```bash
sudo tail -f /var/log/nginx/error.log
```

Cherchez les erreurs liées aux permissions.

## Points importants

1. **Propriétaire** : Les fichiers doivent appartenir à `myinvoice:myinvoice`
2. **Permissions dossiers** : `755` (rwxr-xr-x)
3. **Permissions fichiers** : `644` (rw-r--r--)
4. **Ordre des blocs Nginx** : Le bloc pour les fichiers statiques doit être **AVANT** le bloc `location /`
