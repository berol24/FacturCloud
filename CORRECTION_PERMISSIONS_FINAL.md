# Correction finale des permissions

## Problème identifié

Les dossiers ont les permissions `700` (drwx------) au lieu de `755` (drwxr-xr-x), ce qui empêche Nginx de lire les fichiers.

## Solution

Exécutez ces commandes sur le VPS :

```bash
# 1. Corriger les permissions de TOUS les dossiers dans /var/www/myinvoice
sudo find /var/www/myinvoice -type d -exec chmod 755 {} \;

# 2. Corriger les permissions de TOUS les fichiers
sudo find /var/www/myinvoice -type f -exec chmod 644 {} \;

# 3. Vérifier spécifiquement le dossier assets/images
sudo chmod 755 /var/www/myinvoice/assets/images
sudo chmod 755 /var/www/myinvoice/assets
sudo chmod 755 /var/www/myinvoice

# 4. Vérifier le résultat
ls -la /var/www/myinvoice/assets/images/

# 5. Recharger Nginx
sudo systemctl reload nginx
```

## Vérification

Après avoir exécuté ces commandes, vous devriez voir :

```
drwxr-xr-x 2 myinvoice myinvoice   4096 Jan 13 10:28 .
drwxr-xr-x 3 myinvoice myinvoice   4096 Jan 13 10:28 ..
-rw-r--r-- 1 myinvoice myinvoice 124629 Jan 13 12:17 facture_image.png
...
```

Notez que les dossiers ont maintenant `drwxr-xr-x` (755) au lieu de `drwx------` (700).
