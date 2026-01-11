# 🔍 Clarification : Backend vs Frontend VPS

## 📋 Configuration actuelle

### Backend (API)
- **URL :** `https://groupe10.glassworks-playground.fr/` ✅
- **Configuré dans :** `src/environments/environment.prod.ts`
- **Status :** ✅ Correct (affiche "Hello World!")

### Frontend VPS (serveur de déploiement)
- **IP :** `163.172.177.85` (actuel dans `.gitlab-ci.yml`)
- **Hostname possible :** `groupe-10.glassworks-playground.fr` (avec tiret)
- **URL frontend :** `https://app.groupe10.glassworks-playground.fr` (à configurer)

---

## 🤔 Pourquoi j'ai mis l'IP dans .gitlab-ci.yml ?

Le `VPS_HOST` dans `.gitlab-ci.yml` est utilisé pour :
- Se connecter au VPS via SSH
- Copier les fichiers avec rsync

J'ai mis l'IP `163.172.177.85` car :
1. C'est l'IP que vous utilisez dans votre commande SSH
2. Il y avait eu un problème DNS avec `groupe-10.glassworks-playground.fr` ("Hôte inconnu")

---

## ✅ Options

### Option 1 : Garder l'IP (actuel) ✅

**Avantages :**
- ✅ Plus fiable (pas de problème DNS)
- ✅ Plus rapide (pas de résolution DNS)

**Inconvénients :**
- ❌ Moins lisible
- ❌ Si l'IP change, il faut modifier

### Option 2 : Utiliser le hostname

Si `groupe-10.glassworks-playground.fr` (avec tiret) résout bien vers `163.172.177.85`, on peut l'utiliser :

**Avantages :**
- ✅ Plus lisible
- ✅ Plus maintenable

**Inconvénients :**
- ❌ Dépend du DNS
- ❌ Peut être plus lent

---

## 🎯 Recommandation

**Garder l'IP** est plus sûr pour CI/CD car :
- Pas de problème DNS
- Plus rapide
- Plus fiable

**MAIS** si vous préférez le hostname pour la lisibilité, je peux remettre `groupe-10.glassworks-playground.fr`.

---

## 📝 Note importante

Le `VPS_HOST` dans `.gitlab-ci.yml` est **différent** de l'URL du backend :
- **VPS_HOST** : Où déployer le frontend (163.172.177.85)
- **Backend URL** : Où est l'API (groupe10.glassworks-playground.fr) ✅ Déjà correct

Les deux sont corrects et indépendants !
