# 🔧 Configuration GitLab Runner

## ❌ Problème

```
Ce job est bloqué, car aucun runner en ligne n'a été assigné à ce projet.
```

Cela signifie qu'il n'y a pas de **GitLab Runner** configuré pour exécuter vos pipelines CI/CD.

---

## ✅ Solutions

### Option 1 : Demander à votre administrateur (RECOMMANDÉ)

Dans un environnement scolaire/entreprise, les runners sont généralement gérés par l'administrateur.

**Demandez à votre professeur/administrateur de :**
1. Activer un runner partagé pour votre projet
2. OU vous donner accès à un runner spécifique

**Dans GitLab :**
- Settings > CI/CD > Runners
- Activer un "Shared runner" s'il y en a un disponible

---

### Option 2 : Configurer un runner sur le VPS (Avancé)

Si vous avez accès au VPS, vous pouvez installer un GitLab Runner directement dessus.

#### 2.1 Installer GitLab Runner sur le VPS

```bash
# Se connecter au VPS
ssh root@groupe-10.glassworks-playground.fr

# Télécharger et installer GitLab Runner
curl -L "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh" | sudo bash
sudo apt-get install gitlab-runner
```

#### 2.2 Enregistrer le runner

```bash
# Obtenir le token depuis GitLab
# Settings > CI/CD > Runners > Expand > Registration token

# Enregistrer le runner
sudo gitlab-runner register
```

**Réponses aux questions :**
- GitLab URL : `https://gitlab.mt.glassworks.tech`
- Registration token : (copier depuis GitLab)
- Description : `myinvoice-runner`
- Tags : `docker,linux` (ou laisser vide)
- Executor : `docker`
- Docker image : `node:20-alpine`

#### 2.3 Activer le runner dans GitLab

1. Allez dans **Settings > CI/CD > Runners**
2. Trouvez votre runner dans "Specific runners"
3. Activez-le pour le projet

---

### Option 3 : Utiliser un runner partagé (si disponible)

Dans GitLab :

1. **Settings > CI/CD > Runners**
2. Cherchez dans "Shared runners"
3. Si un runner est disponible, **activez-le** pour votre projet

---

### Option 4 : Désactiver temporairement CI/CD et déployer manuellement

Si vous ne pouvez pas configurer de runner, vous pouvez déployer manuellement.

#### 4.1 Builder localement

```powershell
npm run build
```

#### 4.2 Déployer avec WinSCP

1. Télécharger WinSCP : https://winscp.net/eng/download.php
2. Se connecter au VPS (SFTP)
3. Transférer les fichiers de `dist\myinvoice\browser\` vers `/var/www/myinvoice/myinvoice/`

#### 4.3 Sur le VPS

```bash
sudo chown -R myinvoice:myinvoice /var/www/myinvoice/myinvoice
sudo chmod -R 755 /var/www/myinvoice/myinvoice
sudo systemctl reload nginx
```

---

### Option 5 : Modifier le pipeline pour utiliser un runner spécifique

Si vous savez qu'il y a un runner disponible avec des tags spécifiques, modifiez `.gitlab-ci.yml` :

```yaml
build:
  stage: build
  tags:
    - docker  # Ajouter les tags du runner disponible
  # ... reste de la config
```

---

## 🎯 Solution Recommandée

**Pour un environnement scolaire :**

1. **Demandez à votre professeur** d'activer un runner partagé
2. **OU** utilisez le déploiement manuel (Option 4) qui fonctionne sans runner

---

## 📝 Vérifier les runners disponibles

Dans GitLab :

1. Allez dans **Settings > CI/CD > Runners**
2. Regardez :
   - **Shared runners** : Runners partagés (peuvent être activés)
   - **Specific runners** : Runners spécifiques au projet

Si aucun runner n'est disponible, vous devrez :
- Soit demander à l'administrateur d'en activer un
- Soit utiliser le déploiement manuel

---

## ✅ Alternative : Déploiement sans CI/CD

Si vous ne pouvez pas utiliser CI/CD, utilisez la méthode Git directe sur le VPS (voir `METHODE_GIT.md`).
