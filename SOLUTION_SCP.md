# 🔧 Solution : Erreur "Hôte inconnu" avec SCP

## ❌ Erreur

```
ssh: Could not resolve hostname groupe-10.glassworks-playground.fr: Hôte inconnu
```

---

## ✅ Solutions à essayer

### Solution 1 : Utiliser l'IP directement

Puisque `groupe-10.glassworks-playground.fr` résout vers `51.158.76.187`, essayez :

```powershell
cd dist\myinvoice\browser
scp -r * root@51.158.76.187:/var/www/myinvoice/
```

---

### Solution 2 : Essayer sans le tiret (groupe10)

Le hostname `groupe10.glassworks-playground.fr` (sans tiret) résout vers une autre IP :

```powershell
cd dist\myinvoice\browser
scp -r * root@groupe10.glassworks-playground.fr:/var/www/myinvoice/
```

---

### Solution 3 : Vérifier votre connexion Internet/DNS

```powershell
# Tester la résolution DNS
ping groupe-10.glassworks-playground.fr

# Si ça ne fonctionne pas, essayez de changer de réseau (WiFi différent, partage de connexion mobile)
```

---

### Solution 4 : Utiliser WinSCP avec l'IP

Si SCP ne fonctionne pas en ligne de commande :

1. **Télécharger WinSCP** : https://winscp.net/eng/download.php

2. **Se connecter avec l'IP** :
   - **Hôte :** `51.158.76.187` (ou `groupe10.glassworks-playground.fr`)
   - **Utilisateur :** `root`
   - **Protocole :** SFTP

3. **Transférer les fichiers** :
   - Local : `dist\myinvoice\browser`
   - Distant : `/var/www/myinvoice/`

---

## ⚠️ Important

**Demandez à votre professeur** quel est le bon hostname pour votre groupe :
- `groupe-10.glassworks-playground.fr` (avec tiret) → IP: 51.158.76.187
- `groupe10.glassworks-playground.fr` (sans tiret) → IP: 163.172.177.85

Ces deux hostnames pointent vers des serveurs différents !

---

## 🎯 Commande recommandée à essayer en premier

```powershell
cd C:\Users\berol\OneDrive\Documents\COURS-PREMIERE-ANNEE-DEVELOPPEMENT-WEB\TP-ensemble\sur-github\myinvoice\dist\myinvoice\browser

scp -r * root@51.158.76.187:/var/www/myinvoice/
```

Si vous aviez réussi à faire `ssh root@groupe-10.glassworks-playground.fr` avant (même avec Permission denied), alors `51.158.76.187` est probablement le bon serveur.
