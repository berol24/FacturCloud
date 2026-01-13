# Guide de diagnostic des images en production

## Problèmes courants et solutions

### 1. Vérifier que les images existent sur le VPS

Connectez-vous au VPS et vérifiez :
```bash
ssh root@163.172.177.85
ls -la /var/www/myinvoice/assets/images/
```

Vous devriez voir :
- `image_dashboard1.png`
- `login_page.png`
- `facture_image.png`
- `image_pdf.png`
- `icon.png`

### 2. Vérifier les permissions des fichiers

```bash
# Les fichiers doivent avoir les permissions 644
sudo chmod 644 /var/www/myinvoice/assets/images/*.png

# Les dossiers doivent avoir les permissions 755
sudo chmod 755 /var/www/myinvoice/assets/images
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/assets/images
```

### 3. Vérifier la configuration Nginx

Vérifiez que Nginx sert correctement les fichiers statiques :

```bash
sudo nano /etc/nginx/sites-available/app.groupe10.glassworks-playground.fr
```

La configuration doit avoir un bloc `location` pour les fichiers statiques **AVANT** le bloc `location /` :

```nginx
server {
    listen *:443 ssl http2;
    server_name app.groupe10.glassworks-playground.fr;
    root /var/www/myinvoice;

    # Configuration SSL (ajustez selon votre config)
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

### 4. Tester l'accès aux images

Depuis votre machine locale, testez :
```bash
curl -I https://app.groupe10.glassworks-playground.fr/assets/images/image_dashboard1.png
```

Vous devriez recevoir un `200 OK`.

### 5. Vérifier les logs Nginx

```bash
sudo tail -f /var/log/nginx/error.log
```

Cherchez les erreurs `403 Forbidden` ou `404 Not Found`.

### 6. Recharger Nginx après modifications

```bash
sudo nginx -t  # Vérifier la configuration
sudo systemctl reload nginx  # Recharger Nginx
```

### 7. Vérifier que les images sont dans le build

Après le build Angular, vérifiez :
```bash
ls -la dist/myinvoice/browser/assets/images/
```

Toutes les images doivent être présentes.

### 8. Forcer le rechargement dans le navigateur

- **Chrome/Edge** : `Ctrl + Shift + R` (Windows) ou `Cmd + Shift + R` (Mac)
- **Firefox** : `Ctrl + F5` (Windows) ou `Cmd + Shift + R` (Mac)
- Ou ouvrir les DevTools (F12) > Network > Cocher "Disable cache"

## Solution rapide

Si les images ne s'affichent toujours pas, exécutez ces commandes sur le VPS :

```bash
# 1. Corriger les permissions
sudo chown -R myinvoice:myinvoice /var/www/myinvoice
sudo find /var/www/myinvoice/assets/images -type f -exec chmod 644 {} \;
sudo find /var/www/myinvoice/assets/images -type d -exec chmod 755 {} \;

# 2. Vérifier Nginx
sudo nginx -t
sudo systemctl reload nginx

# 3. Vérifier les fichiers
ls -la /var/www/myinvoice/assets/images/
```
