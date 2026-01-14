#!/bin/bash
# Script pour corriger les permissions des images sur le VPS

echo "🔧 Correction des permissions des images..."

# Définir le chemin de déploiement
DEPLOY_PATH="/var/www/myinvoice"

# 1. Vérifier que le dossier existe
if [ ! -d "$DEPLOY_PATH" ]; then
    echo "❌ Erreur: Le dossier $DEPLOY_PATH n'existe pas!"
    exit 1
fi

# 2. Corriger le propriétaire de tous les fichiers
echo "📁 Correction du propriétaire..."
sudo chown -R myinvoice:myinvoice "$DEPLOY_PATH"

# 3. Corriger les permissions des dossiers (755)
echo "📂 Correction des permissions des dossiers..."
sudo find "$DEPLOY_PATH" -type d -exec chmod 755 {} \;

# 4. Corriger les permissions des fichiers (644)
echo "📄 Correction des permissions des fichiers..."
sudo find "$DEPLOY_PATH" -type f -exec chmod 644 {} \;

# 5. Vérifier spécifiquement le dossier assets/images
echo "🖼️  Vérification du dossier assets/images..."
if [ -d "$DEPLOY_PATH/assets/images" ]; then
    sudo chmod 755 "$DEPLOY_PATH/assets/images"
    sudo chown myinvoice:myinvoice "$DEPLOY_PATH/assets/images"
    sudo find "$DEPLOY_PATH/assets/images" -type f -exec chmod 644 {} \;
    sudo find "$DEPLOY_PATH/assets/images" -type d -exec chmod 755 {} \;
    
    echo "✅ Permissions corrigées pour assets/images"
    echo "📋 Liste des fichiers:"
    ls -la "$DEPLOY_PATH/assets/images/"
else
    echo "⚠️  Le dossier assets/images n'existe pas!"
fi

# 6. Vérifier la configuration Nginx
echo ""
echo "🔍 Vérification de la configuration Nginx..."
sudo nginx -t

# 7. Recharger Nginx
echo ""
echo "🔄 Rechargement de Nginx..."
sudo systemctl reload nginx

echo ""
echo "✅ Correction terminée!"
echo ""
echo "📋 Vérification finale:"
ls -la "$DEPLOY_PATH/assets/images/" | head -10
