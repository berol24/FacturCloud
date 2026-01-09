# 🔧 Correction des Permissions

## 📋 État actuel

Vos fichiers sont dans `/var/www/myinvoice/` mais appartiennent à `root:root`. Il faut les mettre à `myinvoice:myinvoice`.

---

## ✅ Correction des permissions

Sur le VPS, exécutez :

```bash
# Mettre les permissions correctes
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/
sudo chmod -R 755 /var/www/myinvoice/
```

Cela va :
- Changer le propriétaire de tous les fichiers vers `myinvoice:myinvoice`
- Donner les bonnes permissions (755 = lecture/écriture/exécution pour le propriétaire, lecture/exécution pour les autres)

---

## ✅ Vérification

```bash
ls -la /var/www/myinvoice/
```

Vous devriez voir que tous les fichiers appartiennent maintenant à `myinvoice:myinvoice`.

---

## 📝 Note

Il y a un sous-dossier `myinvoice` dans `/var/www/myinvoice/`. C'est normal si c'était là avant. Les fichiers de votre application Angular sont directement dans `/var/www/myinvoice/`, ce qui est correct selon les instructions du professeur.
