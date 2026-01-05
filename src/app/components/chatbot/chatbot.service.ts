import { Injectable } from '@angular/core';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  quickReplies?: string[];
}

interface KnowledgeEntry {
  patterns: string[];
  response: string;
  quickReplies?: string[];
  category: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  // Base de connaissances exhaustive
  private knowledge: KnowledgeEntry[] = [
    // ═══════════════════════════════════════════════════════════════
    // COMPTE & AUTHENTIFICATION
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'compte',
      patterns: [
        'créer un compte', 'creer un compte', 'créer compte', 'creer compte',
        'comment créer un compte', 'comment creer un compte',
        'inscription', 'inscrire', 's\'inscrire', 'm\'inscrire', 'je veux m\'inscrire',
        'nouveau compte', 'ouvrir un compte', 'ouvrir compte',
        'avoir un compte', 'obtenir un compte', 'faire un compte',
        'enregistrer', 's\'enregistrer', 'register', 'signup', 'sign up',
        'je n\'ai pas de compte', 'pas de compte', 'besoin d\'un compte',
        'comment s\'inscrire', 'où s\'inscrire', 'ou s\'inscrire',
        'première utilisation', 'nouveau utilisateur', 'nouvel utilisateur',
        'commencer', 'démarrer', 'débuter'
      ],
      response: '📝 **Comment créer un compte FacturCloud :**\n\n**Étape 1 :** Cliquez sur **"S\'inscrire"** ou **"Créer un compte"**\n\n**Étape 2 :** Remplissez le formulaire :\n• Votre **adresse email**\n• Un **mot de passe** sécurisé (min. 8 caractères)\n• **Nom** de votre entreprise\n• **SIRET** (optionnel)\n\n**Étape 3 :** Cliquez sur **"Valider"**\n\n✅ Vous recevrez un email de confirmation. Ensuite, connectez-vous !',
      quickReplies: ['Comment se connecter ?', 'C\'est quoi le SIRET ?', 'J\'ai oublié mon mot de passe']
    },
    {
      category: 'compte',
      patterns: [
        'se connecter', 'connecter', 'connexion', 'login', 'log in',
        'comment se connecter', 'comment me connecter', 'comment connecter',
        'accéder à mon compte', 'acceder a mon compte', 'accéder au compte',
        'entrer', 'rentrer', 'authentifier', 's\'authentifier',
        'ouvrir session', 'démarrer session', 'identifiant', 'identifiants',
        'je veux me connecter', 'je n\'arrive pas à me connecter',
        'problème connexion', 'probleme connexion', 'connexion impossible',
        'page de connexion', 'écran de connexion', 'formulaire connexion',
        'où se connecter', 'ou se connecter'
      ],
      response: '🔐 **Comment se connecter à FacturCloud :**\n\n**Étape 1 :** cliquez sur "Connexion" en haut à droite)\n\n**Étape 2 :** Entrez votre **email**\n\n**Étape 3 :** Entrez votre **mot de passe**\n\n**Étape 4 :** Cliquez sur **"Se connecter"**\n\n💡 **Astuce :** Cochez "Se souvenir de moi" pour rester connecté.\n\n⚠️ **Problème ?** Vérifiez que le Caps Lock n\'est pas activé.',
      quickReplies: ['Créer un compte', 'Mot de passe oublié', 'Dashboard']
    },
    {
      category: 'compte',
      patterns: [
        'mot de passe oublié', 'oublié mot de passe', 'oublie mot de passe',
        'mot de passe perdu', 'perdu mot de passe', 'password oublié',
        'réinitialiser mot de passe', 'reinitialiser mot de passe',
        'reset password', 'changer mot de passe', 'modifier mot de passe',
        'nouveau mot de passe', 'récupérer mot de passe', 'recuperer mot de passe',
        'je ne me souviens plus', 'plus de mot de passe',
        'mot de passe ne marche pas', 'mot de passe incorrect',
        'mdp oublié', 'mdp perdu'
      ],
      response: '🔑 **Mot de passe oublié ?**\n\n**Étape 1 :** Allez sur la page de connexion (**/login**)\n\n**Étape 2 :** Cliquez sur **"Mot de passe oublié ?"**\n\n**Étape 3 :** Entrez votre **adresse email**\n\n**Étape 4 :** Cliquez sur **"Envoyer"**\n\n**Étape 5 :** Vérifiez votre **boîte de réception** (et spam !)\n\n**Étape 6 :** Cliquez sur le lien et créez un nouveau mot de passe\n\n⏰ Le lien expire après 24h.',
      quickReplies: ['Comment se connecter ?', 'Créer un compte', 'Contacter le support']
    },
    {
      category: 'compte',
      patterns: [
        'déconnecter', 'deconnecter', 'déconnexion', 'deconnexion',
        'se déconnecter', 'me déconnecter', 'logout', 'log out',
        'quitter', 'sortir', 'fermer session', 'terminer session',
        'comment se déconnecter', 'où se déconnecter'
      ],
      response: '👋 **Comment se déconnecter :**\n\n**Option 1 :** Cliquez sur votre **avatar/profil** (en haut à droite) → **"Déconnexion"**\n\n**Option 2 :** Menu → **Paramètres** → **"Se déconnecter"**\n\n✅ Vous serez redirigé vers la page de connexion.\n\n💡 **Conseil sécurité :** Toujours se déconnecter sur un ordinateur partagé.',
      quickReplies: ['Comment se connecter ?', 'Dashboard']
    },
    {
      category: 'compte',
      patterns: [
        'profil', 'mon profil', 'voir profil', 'modifier profil',
        'paramètres', 'parametres', 'réglages', 'reglages', 'settings',
        'mes informations', 'informations personnelles', 'données personnelles',
        'changer email', 'modifier email', 'changer nom', 'modifier nom',
        'mon compte', 'gérer compte', 'gerer compte', 'compte utilisateur'
      ],
      response: '👤 **Gérer votre profil :**\n\n**Pour accéder à votre profil :**\n1. Cliquez sur votre **avatar** (en haut à droite)\n2. Sélectionnez **"Mon profil"** ou **"Paramètres"**\n\n**Vous pouvez modifier :**\n• Votre nom / prénom\n• Adresse email\n• Mot de passe\n• Informations entreprise\n• Logo (optionnel)\n\n💡 N\'oubliez pas de **sauvegarder** après modification.',
      quickReplies: ['Changer mot de passe', 'Dashboard', 'Aide']
    },

    // ═══════════════════════════════════════════════════════════════
    // NAVIGATION & INTERFACE
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'navigation',
      patterns: [
        'navigation', 'naviguer', 'menu', 'où aller', 'ou aller',
        'comment aller', 'trouver', 'où trouver', 'ou trouver',
        'où est', 'ou est', 'chercher', 'rechercher',
        'page', 'pages', 'section', 'sections', 'onglet', 'onglets',
        'interface', 'écran', 'affichage'
      ],
      response: '🧭 **Navigation dans FacturCloud :**\n\n**Menu principal (barre latérale) :**\n\n📊 **Dashboard** → Tableau de bord, statistiques\n📄 **Factures** → Liste et création de factures\n👥 **Clients** → Gérer vos clients\n📦 **Articles** → Catalogue produits/services\n⚙️ **Paramètres** → Configuration du compte\n\n**En haut à droite :**\n• 🔔 Notifications\n• 👤 Profil / Déconnexion\n\n💡 Utilisez le **menu hamburger** (☰) sur mobile.',
      quickReplies: ['Dashboard', 'Factures', 'Créer une facture']
    },
    {
      category: 'navigation',
      patterns: [
        'dashboard', 'tableau de bord', 'tableau bord', 'accueil',
        'page d\'accueil', 'page accueil', 'home', 'page principale',
        'écran principal', 'vue d\'ensemble', 'résumé', 'synthèse',
        'aller au dashboard', 'voir dashboard', 'afficher dashboard'
      ],
      response: '📊 **Le Dashboard (Tableau de bord) :**\n\n**URL :** /dashboard\n\n**Ce que vous y trouvez :**\n\n💰 **Chiffre d\'affaires** du mois\n📄 **Nombre de factures** par état :\n   • Brouillons\n   • Finalisées\n   • Publiées\n⏳ **Factures impayées**\n📈 **Graphiques** d\'évolution\n🕐 **Factures récentes**\n\n**Pour y accéder :**\nCliquez sur **"Dashboard"** dans le menu ou allez sur **/dashboard**',
      quickReplies: ['Créer une facture', 'Voir mes factures', 'Statistiques']
    },

    // ═══════════════════════════════════════════════════════════════
    // FACTURES - CRÉATION
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'factures',
      patterns: [
        'créer une facture', 'creer une facture', 'créer facture', 'creer facture',
        'nouvelle facture', 'ajouter facture', 'faire une facture', 'faire facture',
        'établir facture', 'etablir facture', 'rédiger facture', 'rediger facture',
        'comment créer une facture', 'comment creer une facture',
        'comment faire une facture', 'générer facture', 'generer facture',
        'je veux créer une facture', 'je veux faire une facture',
        'facturer', 'facturation', 'émettre facture', 'emettre facture'
      ],
      response: '📄 **Créer une nouvelle facture :**\n\n**Étape 1 - Accéder**\n→ Menu **Factures** → **"+ Nouvelle facture"**\n\n**Étape 2 - Émetteur (vous)**\n• Sélectionnez votre entreprise\n• Ou entrez le **SIRET** pour auto-remplir\n\n**Étape 3 - Destinataire (client)**\n• Choisissez un client existant\n• Ou créez-en un nouveau (SIRET recommandé)\n\n**Étape 4 - Articles**\n• Ajoutez vos produits/services\n• Quantité, prix unitaire, TVA\n\n**Étape 5 - Validation**\n• Vérifiez le récapitulatif\n• Enregistrez en **brouillon** ou **finalisez**\n\n💡 Vous pouvez sauvegarder à tout moment !',
      quickReplies: ['Ajouter des articles', 'C\'est quoi le SIRET ?', 'États des factures']
    },
    {
      category: 'factures',
      patterns: [
        'voir factures', 'mes factures', 'liste factures', 'liste des factures',
        'afficher factures', 'consulter factures', 'toutes les factures',
        'historique factures', 'historique des factures', 'factures créées',
        'où sont mes factures', 'ou sont mes factures', 'retrouver facture',
        'chercher facture', 'rechercher facture', 'trouver facture'
      ],
      response: '📋 **Voir vos factures :**\n\n**Comment y accéder :**\n→ Menu → **Factures** (ou URL **/invoices**)\n\n**Fonctionnalités :**\n\n🔍 **Rechercher** par numéro ou client\n\n🏷️ **Filtrer** par état :\n   • 🔵 Brouillon\n   • 🟡 Finalisée\n   • 🟢 Publiée\n\n📅 **Trier** par date\n\n👁️ **Actions par facture :**\n   • Voir détails\n   • Modifier (si brouillon)\n   • Télécharger PDF (si publiée)\n   • Supprimer (si pas publiée)',
      quickReplies: ['Créer une facture', 'États des factures', 'Télécharger PDF']
    },
    {
      category: 'factures',
      patterns: [
        'modifier facture', 'éditer facture', 'editer facture', 'changer facture',
        'corriger facture', 'mettre à jour facture', 'mettre a jour facture',
        'comment modifier', 'je veux modifier', 'modification facture',
        'erreur sur facture', 'erreur facture', 'corriger erreur'
      ],
      response: '✏️ **Modifier une facture :**\n\n**Étape 1 :** Allez dans **Factures**\n\n**Étape 2 :** Cliquez sur la facture à modifier\n\n**Étape 3 :** Cliquez sur **"Modifier"**\n\n**Étape 4 :** Faites vos changements\n\n**Étape 5 :** Cliquez sur **"Enregistrer"**\n\n⚠️ **Important :**\n• ✅ Factures **brouillon** = modifiables\n• ⚠️ Factures **finalisées** = dépubliez d\'abord\n• ❌ Factures **publiées** = IMMUABLES (créez un avoir)',
      quickReplies: ['C\'est quoi un avoir ?', 'États des factures', 'Supprimer facture']
    },
    {
      category: 'factures',
      patterns: [
        'supprimer facture', 'effacer facture', 'annuler facture',
        'delete facture', 'enlever facture', 'retirer facture',
        'comment supprimer', 'je veux supprimer', 'suppression facture'
      ],
      response: '🗑️ **Supprimer une facture :**\n\n**Étape 1 :** Ouvrez la facture\n\n**Étape 2 :** Cliquez sur **"Supprimer"** (icône poubelle)\n\n**Étape 3 :** **Confirmez** la suppression\n\n⚠️ **Règles importantes :**\n\n✅ **Brouillon** → Supprimable\n✅ **Finalisée** → Supprimable\n❌ **Publiée** → **NON supprimable**\n\n📜 *Les factures publiées doivent être conservées (obligation légale). Pour annuler, créez un **avoir**.*',
      quickReplies: ['C\'est quoi un avoir ?', 'États des factures']
    },
    {
      category: 'factures',
      patterns: [
        'numéro facture', 'numero facture', 'numérotation', 'numerotation',
        'référence facture', 'reference facture', 'format numéro',
        'changer numéro', 'personnaliser numéro', 'préfixe facture'
      ],
      response: '🔢 **Numérotation des factures :**\n\n**Format par défaut :** FACT-AAAA-XXXXX\n• AAAA = Année\n• XXXXX = Numéro séquentiel\n\n**Exemple :** FACT-2026-00001\n\n📜 **Règles légales :**\n• Numérotation **continue** et **chronologique**\n• Pas de "trous" dans la séquence\n• Unique pour chaque facture\n\n⚙️ Pour personnaliser le préfixe, allez dans **Paramètres** → **Factures**',
      quickReplies: ['Créer une facture', 'Paramètres']
    },

    // ═══════════════════════════════════════════════════════════════
    // FACTURES - ÉTATS (WORKFLOW)
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'etats',
      patterns: [
        'états facture', 'etats facture', 'état facture', 'etat facture',
        'statut facture', 'status facture', 'cycle facture', 'workflow',
        'brouillon finalisée publiée', 'les différents états',
        'c\'est quoi les états', 'expliquer les états'
      ],
      response: '📌 **Les 3 états d\'une facture :**\n\n🔵 **BROUILLON**\n• Facture en cours de création\n• ✅ Modifiable à volonté\n• ✅ Supprimable\n• ❌ Non officielle\n\n🟡 **FINALISÉE**\n• Facture vérifiée, prête à envoyer\n• ⚠️ Peut revenir en brouillon\n• ✅ Supprimable\n• ❌ Pas encore de valeur légale\n\n🟢 **PUBLIÉE**\n• Facture **officielle**\n• ❌ IMMUABLE (non modifiable)\n• ❌ Non supprimable\n• ✅ PDF disponible\n• ✅ Valeur légale',
      quickReplies: ['Finaliser', 'Publier', 'Télécharger PDF']
    },
    {
      category: 'etats',
      patterns: [
        'finaliser', 'finaliser facture', 'finalisation', 'valider facture',
        'comment finaliser', 'je veux finaliser', 'passer en finalisé',
        'brouillon vers finalisé', 'terminer facture'
      ],
      response: '✅ **Finaliser une facture :**\n\n**Pourquoi finaliser ?**\n→ Marquer la facture comme "prête" avant publication\n\n**Comment faire :**\n1. Ouvrez une facture en **brouillon**\n2. Vérifiez toutes les informations\n3. Cliquez sur **"Finaliser"**\n\n**Après finalisation :**\n• La facture passe en état 🟡 **Finalisée**\n• Vous pouvez encore la **dépublier** pour modifier\n• Prochaine étape : **Publier**\n\n💡 C\'est une étape de vérification !',
      quickReplies: ['Publier', 'États des factures']
    },
    {
      category: 'etats',
      patterns: [
        'publier', 'publier facture', 'publication', 'officialiser',
        'comment publier', 'je veux publier', 'rendre officielle',
        'finalisé vers publié', 'émettre officiellement'
      ],
      response: '📤 **Publier une facture :**\n\n**Prérequis :** La facture doit être **finalisée**\n\n**Comment faire :**\n1. Ouvrez une facture **finalisée**\n2. Cliquez sur **"Publier"**\n3. **Confirmez** l\'action\n\n⚠️ **ATTENTION - Action irréversible !**\n\nUne fois publiée, la facture :\n• Devient **IMMUABLE** (impossible à modifier)\n• Ne peut **PAS** être supprimée\n• A une **valeur légale**\n• Le **PDF** devient disponible\n\n📜 *Obligation légale de conservation*',
      quickReplies: ['Télécharger PDF', 'C\'est quoi un avoir ?', 'États des factures']
    },
    {
      category: 'etats',
      patterns: [
        'avoir', 'facture d\'avoir', 'créer avoir', 'note de crédit',
        'annuler facture publiée', 'rembourser', 'remboursement',
        'comment annuler une facture publiée', 'facture erreur publiée'
      ],
      response: '📝 **Facture d\'avoir (note de crédit) :**\n\n**C\'est quoi ?**\nUne facture "inverse" qui annule partiellement ou totalement une facture publiée.\n\n**Quand l\'utiliser ?**\n• Erreur sur une facture publiée\n• Remboursement client\n• Retour de marchandise\n\n**Comment créer un avoir :**\n1. Menu **Factures** → **"Nouvel avoir"**\n2. Sélectionnez la facture d\'origine\n3. Indiquez le montant à créditer\n4. Finalisez et publiez\n\n💡 L\'avoir vient en déduction du chiffre d\'affaires.',
      quickReplies: ['Créer une facture', 'États des factures']
    },

    // ═══════════════════════════════════════════════════════════════
    // PDF & EXPORT
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'pdf',
      patterns: [
        'pdf', 'télécharger', 'telecharger', 'download', 'télécharger pdf',
        'exporter', 'export', 'imprimer', 'print', 'impression',
        'obtenir pdf', 'avoir pdf', 'générer pdf', 'generer pdf',
        'facture pdf', 'document pdf', 'fichier pdf',
        'envoyer facture', 'envoyer par email', 'envoyer mail'
      ],
      response: '📥 **Télécharger une facture PDF :**\n\n**Prérequis :** La facture doit être **publiée**\n\n**Comment faire :**\n1. Allez dans **Factures**\n2. Ouvrez une facture **publiée** (🟢)\n3. Cliquez sur **"Télécharger PDF"** 📥\n\n**Le PDF contient :**\n• Toutes les informations légales\n• Format **Factur-X** (PDF + XML)\n• QR Code (optionnel)\n• Votre logo (si configuré)\n\n📧 **Envoyer par email :**\nCliquez sur **"Envoyer"** après téléchargement, ou utilisez votre messagerie.',
      quickReplies: ['C\'est quoi Factur-X ?', 'Publier', 'États des factures']
    },
    {
      category: 'pdf',
      patterns: [
        'factur-x', 'facturx', 'factur x', 'format facture', 'norme facture',
        'xml', 'facture électronique', 'facture electronique',
        'législation', 'legislation', 'conforme', 'conformité', 'legal'
      ],
      response: '📋 **Factur-X - Format officiel :**\n\n**C\'est quoi ?**\nUn format hybride combinant :\n• 📄 **PDF** lisible par l\'humain\n• 💾 **XML** lisible par les logiciels\n\n**Avantages :**\n✅ Conforme à la **législation française**\n✅ Échange automatisé possible\n✅ Obligatoire pour les **marchés publics**\n✅ Standard européen (EN 16931)\n\n**Niveaux Factur-X :**\n• Minimum\n• Basic\n• EN 16931 (complet)\n\n📜 FacturCloud génère des factures **Factur-X conformes** automatiquement.',
      quickReplies: ['Télécharger PDF', 'Créer une facture']
    },

    // ═══════════════════════════════════════════════════════════════
    // CLIENTS
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'clients',
      patterns: [
        'client', 'clients', 'ajouter client', 'nouveau client', 'créer client',
        'destinataire', 'émetteur', 'emetteur', 'bénéficiaire', 'beneficiaire',
        'fournisseur', 'partenaire', 'contact', 'entreprise cliente',
        'gérer clients', 'gerer clients', 'liste clients', 'mes clients'
      ],
      response: '👤 **Gestion des clients :**\n\n**Vocabulaire :**\n• **Émetteur** = Vous (celui qui facture)\n• **Destinataire** = Votre client (celui qui paie)\n\n**Ajouter un client :**\n1. Menu **Clients** → **"+ Nouveau client"**\n   OU pendant la création de facture\n\n2. Entrez le **SIRET** (recommandé)\n   → Auto-remplissage des infos !\n\n3. Ou saisissez manuellement :\n   • Nom / Raison sociale\n   • Adresse complète\n   • Email, téléphone\n\n💡 Les clients sont **sauvegardés** pour réutilisation.',
      quickReplies: ['C\'est quoi le SIRET ?', 'Créer une facture']
    },
    {
      category: 'clients',
      patterns: [
        'siret', 'numéro siret', 'numero siret', 'siren', 'siret entreprise',
        'identifiant entreprise', 'numéro entreprise', 'code entreprise',
        'trouver siret', 'chercher siret', 'où trouver siret',
        'c\'est quoi siret', 'siret c\'est quoi', 'à quoi sert siret'
      ],
      response: '🔢 **Le numéro SIRET :**\n\n**Définition :**\nNuméro unique identifiant chaque **établissement** d\'une entreprise en France.\n\n**Format :** 14 chiffres\n• SIREN (9 chiffres) = identifie l\'entreprise\n• NIC (5 chiffres) = identifie l\'établissement\n\n**Dans FacturCloud :**\n→ Entrez le SIRET d\'un client\n→ Les infos se remplissent **automatiquement** !\n   • Nom, raison sociale\n   • Adresse complète\n   • Code APE/NAF\n\n🔍 **Trouver un SIRET :**\n• societe.com\n• infogreffe.fr\n• pappers.fr',
      quickReplies: ['Ajouter un client', 'Créer une facture']
    },
    {
      category: 'clients',
      patterns: [
        'modifier client', 'éditer client', 'changer client', 'mettre à jour client',
        'supprimer client', 'effacer client', 'enlever client'
      ],
      response: '✏️ **Modifier / Supprimer un client :**\n\n**Modifier :**\n1. Menu **Clients**\n2. Cliquez sur le client\n3. **"Modifier"**\n4. Faites vos changements\n5. **"Enregistrer"**\n\n**Supprimer :**\n1. Menu **Clients**\n2. Cliquez sur le client\n3. **"Supprimer"**\n4. Confirmez\n\n⚠️ **Note :** Un client avec des factures associées ne peut pas être supprimé (pour garder l\'historique).',
      quickReplies: ['Ajouter un client', 'Voir mes factures']
    },

    // ═══════════════════════════════════════════════════════════════
    // ARTICLES & PRODUITS
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'articles',
      patterns: [
        'article', 'articles', 'produit', 'produits', 'service', 'services',
        'ligne facture', 'lignes facture', 'ajouter article', 'ajouter produit',
        'ajouter ligne', 'nouvelle ligne', 'prestation', 'prestations',
        'catalogue', 'inventaire', 'stock'
      ],
      response: '📦 **Ajouter des articles/produits :**\n\n**Lors de la création de facture :**\n\n1. Étape **"Articles"**\n\n2. Pour chaque ligne, renseignez :\n   • 📝 **Description** du produit/service\n   • 🔢 **Quantité**\n   • 💰 **Prix unitaire HT**\n   • 📊 **Taux de TVA** (20% par défaut)\n\n3. Cliquez sur **"+ Ajouter une ligne"**\n\n**Calculs automatiques :**\n• Total HT par ligne\n• Total TVA\n• Total TTC\n\n💡 **Astuce :** Enregistrez vos articles dans le **catalogue** pour les réutiliser.',
      quickReplies: ['TVA', 'Créer une facture', 'Catalogue']
    },
    {
      category: 'articles',
      patterns: [
        'tva', 'taxe', 'taxes', 'taux tva', 'pourcentage tva',
        'hors taxe', 'ht', 'ttc', 'toutes taxes comprises',
        'calcul tva', 'montant tva', 'différents taux',
        '20%', '10%', '5.5%', '2.1%'
      ],
      response: '💰 **La TVA dans FacturCloud :**\n\n**Taux courants en France :**\n• **20%** → Taux normal (par défaut)\n• **10%** → Taux intermédiaire (resto, travaux...)\n• **5.5%** → Taux réduit (alimentation, livres...)\n• **2.1%** → Taux super-réduit (presse, médicaments...)\n• **0%** → Exonéré\n\n**Dans FacturCloud :**\n• Modifiable **par article**\n• Calcul **automatique** des totaux\n\n**Affichage facture :**\n• Total HT (Hors Taxes)\n• Montant TVA (par taux)\n• Total TTC (Toutes Taxes Comprises)',
      quickReplies: ['Ajouter des articles', 'Créer une facture']
    },
    {
      category: 'articles',
      patterns: [
        'catalogue', 'catalogue articles', 'catalogue produits',
        'sauvegarder article', 'enregistrer article', 'article favori',
        'réutiliser article', 'article récurrent'
      ],
      response: '📚 **Catalogue d\'articles :**\n\n**C\'est quoi ?**\nUne bibliothèque de vos produits/services enregistrés pour les réutiliser facilement.\n\n**Créer un article au catalogue :**\n1. Menu **Articles** → **"+ Nouveau"**\n2. Renseignez :\n   • Nom / Description\n   • Prix unitaire par défaut\n   • Taux TVA par défaut\n   • Catégorie (optionnel)\n3. **Enregistrer**\n\n**Utiliser dans une facture :**\n→ Lors de l\'ajout de ligne, sélectionnez depuis le catalogue\n→ Les infos se remplissent automatiquement !',
      quickReplies: ['Ajouter des articles', 'Créer une facture']
    },

    // ═══════════════════════════════════════════════════════════════
    // PAIEMENT
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'paiement',
      patterns: [
        'paiement', 'payer', 'règlement', 'reglement', 'moyen paiement',
        'mode paiement', 'virement', 'carte', 'carte bancaire', 'cb',
        'chèque', 'cheque', 'espèces', 'especes', 'paypal', 'prélèvement',
        'échéance', 'echeance', 'délai paiement', 'delai paiement',
        'conditions paiement', 'date paiement'
      ],
      response: '💳 **Moyens et conditions de paiement :**\n\n**Moyens disponibles :**\n• 🏦 Virement bancaire\n• 💳 Carte bancaire\n• 📝 Chèque\n• 💵 Espèces\n• 📱 PayPal / Stripe\n• 🔄 Prélèvement\n\n**Configurer dans la facture :**\n1. Section **"Paiement"**\n2. Sélectionnez le moyen\n3. Indiquez la **date d\'échéance**\n4. Ajoutez vos **coordonnées bancaires** (IBAN)\n\n**Sur le PDF :**\n→ Le moyen de paiement et l\'échéance apparaissent automatiquement.',
      quickReplies: ['Créer une facture', 'Télécharger PDF']
    },
    {
      category: 'paiement',
      patterns: [
        'impayé', 'impaye', 'facture impayée', 'facture impayee',
        'retard paiement', 'relance', 'relancer', 'rappel',
        'facture non payée', 'client ne paie pas', 'recouvrement'
      ],
      response: '⏳ **Gérer les factures impayées :**\n\n**Sur le Dashboard :**\n→ Consultez le bloc **"Factures impayées"**\n\n**Relancer un client :**\n1. Ouvrez la facture concernée\n2. Cliquez sur **"Envoyer une relance"**\n3. Ou téléchargez le PDF et envoyez manuellement\n\n**Bonnes pratiques :**\n• 📧 1ère relance : J+7 après échéance\n• 📧 2ème relance : J+15\n• 📞 Appel téléphonique : J+21\n• ⚖️ Mise en demeure : J+30\n\n💡 Pensez aux **pénalités de retard** (mentions légales sur la facture).',
      quickReplies: ['Dashboard', 'Voir mes factures']
    },

    // ═══════════════════════════════════════════════════════════════
    // STATISTIQUES
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'stats',
      patterns: [
        'statistiques', 'stats', 'chiffre affaires', 'ca', 'revenus',
        'bénéfices', 'benefices', 'gains', 'recettes', 'montant total',
        'combien', 'combien j\'ai', 'combien gagné', 'rapport', 'bilan',
        'analyse', 'performance', 'résultat', 'resultat'
      ],
      response: '📊 **Statistiques et chiffre d\'affaires :**\n\n**Accessible depuis le Dashboard :**\n\n💰 **Chiffre d\'affaires**\n• Ce mois-ci\n• Mois précédent\n• Année en cours\n\n📈 **Graphiques**\n• Évolution mensuelle\n• Répartition par client\n• Répartition par produit\n\n📄 **Factures**\n• Nombre total\n• Par état (brouillon/finalisé/publié)\n• Montant moyen\n\n⏳ **Paiements**\n• Factures payées\n• Factures en attente\n• Retards de paiement',
      quickReplies: ['Dashboard', 'Voir mes factures']
    },

    // ═══════════════════════════════════════════════════════════════
    // AIDE & SUPPORT
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'aide',
      patterns: [
        'aide', 'help', 'aidez-moi', 'aider', 'assistance',
        'je comprends pas', 'je ne comprends pas', 'pas compris',
        'c\'est quoi', 'qu\'est-ce que', 'expliquer', 'explication',
        'comment ça marche', 'comment ca marche', 'fonctionnement',
        'question', 'questions', 'renseignement', 'information'
      ],
      response: '❓ **Centre d\'aide FacturCloud :**\n\nJe peux vous aider sur :\n\n👤 **Compte**\n• Créer un compte\n• Se connecter\n• Mot de passe oublié\n\n📄 **Factures**\n• Créer une facture\n• Modifier / Supprimer\n• États (brouillon, finalisé, publié)\n• Télécharger PDF\n\n👥 **Clients**\n• Ajouter un client\n• SIRET\n\n📊 **Dashboard**\n• Statistiques\n• Chiffre d\'affaires\n\n**Posez votre question ou cliquez sur une suggestion !**',
      quickReplies: ['Créer un compte', 'Créer une facture', 'Dashboard', 'États des factures']
    },
    {
      category: 'aide',
      patterns: [
        'problème', 'probleme', 'bug', 'erreur', 'marche pas', 'fonctionne pas',
        'bloqué', 'bloque', 'impossible', 'ne marche pas', 'ne fonctionne pas',
        'planté', 'plante', 'crash', 'écran blanc', 'page blanche'
      ],
      response: '🔧 **Problème technique ?**\n\n**Essayez d\'abord :**\n1. 🔄 **Rafraîchir** la page (F5 ou Ctrl+R)\n2. 🗑️ **Vider le cache** du navigateur\n3. 🔌 Vérifier votre **connexion internet**\n4. 🌐 Essayer un **autre navigateur**\n\n**Si le problème persiste :**\n• Notez le **message d\'erreur** exact\n• Faites une **capture d\'écran**\n• Contactez le **support**\n\n📧 **Email support :** support@facturcloud.fr\n\n💡 Précisez : navigateur utilisé, action effectuée, message d\'erreur.',
      quickReplies: ['Contacter support', 'Aide']
    },
    {
      category: 'aide',
      patterns: [
        'contact', 'contacter', 'support', 'service client', 'assistance technique',
        'joindre', 'appeler', 'téléphone', 'telephone', 'email support',
        'parler à quelqu\'un', 'humain', 'conseiller'
      ],
      response: '📞 **Contacter le support FacturCloud :**\n\n📧 **Email :** support@facturcloud.fr\n\n⏰ **Horaires :** Lun-Ven, 9h-18h\n\n📝 **Dans votre message, précisez :**\n• Votre email de compte\n• Description du problème\n• Captures d\'écran si possible\n• Message d\'erreur exact\n\n⏱️ **Délai de réponse :** 24-48h ouvrées\n\n🚨 **Urgent ?** Mettez "URGENT" dans l\'objet du mail.',
      quickReplies: ['Aide', 'Dashboard']
    },

    // ═══════════════════════════════════════════════════════════════
    // À PROPOS DU SITE
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'apropos',
      patterns: [
        'c\'est quoi facturcloud', 'qu\'est-ce que facturcloud', 'facturcloud c\'est quoi',
        'à quoi sert', 'a quoi sert', 'utilité', 'pourquoi utiliser',
        'présentation', 'presentation', 'description', 'fonctionnalités',
        'ce site', 'cette application', 'ce logiciel', 'cet outil'
      ],
      response: '🌐 **FacturCloud - Présentation :**\n\n**FacturCloud** est une application de **gestion de factures** en ligne.\n\n✅ **Fonctionnalités principales :**\n• Créer des factures professionnelles\n• Gérer vos clients (auto-remplissage SIRET)\n• Suivre votre chiffre d\'affaires\n• Exporter en PDF (format Factur-X)\n• Dashboard avec statistiques\n\n🎯 **Pour qui ?**\n• Auto-entrepreneurs\n• TPE / PME\n• Freelances\n• Artisans\n\n💰 **Prix :** Gratuit\n\n📜 **Conformité :** Législation française (Factur-X)',
      quickReplies: ['Créer un compte', 'Créer une facture', 'Dashboard']
    },
    {
      category: 'apropos',
      patterns: [
        'gratuit', 'prix', 'tarif', 'coût', 'cout', 'combien ça coûte',
        'payant', 'abonnement', 'premium', 'version gratuite', 'essai'
      ],
      response: '💰 **Tarification FacturCloud :**\n\n🆓 **Actuellement GRATUIT !**\n\n**Inclus sans frais :**\n• ✅ Création de factures illimitée\n• ✅ Gestion des clients\n• ✅ Export PDF Factur-X\n• ✅ Dashboard et statistiques\n• ✅ Stockage sécurisé\n\n**Pas de :**\n• ❌ Période d\'essai limitée\n• ❌ Carte bancaire requise\n• ❌ Fonctionnalités bloquées\n\n🚀 Créez votre compte et commencez à facturer !',
      quickReplies: ['Créer un compte', 'Créer une facture']
    },

    // ═══════════════════════════════════════════════════════════════
    // SALUTATIONS & POLITESSE
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'salut',
      patterns: [
        'bonjour', 'salut', 'hello', 'bonsoir', 'bonne journée',
        'coucou', 'hey', 'hi', 'yo', 'wesh', 'cc'
      ],
      response: 'Bonjour ! 👋\n\nJe suis l\'assistant FacturCloud. Comment puis-je vous aider aujourd\'hui ?',
      quickReplies: ['Créer un compte', 'Créer une facture', 'Dashboard', 'Aide']
    },
    {
      category: 'salut',
      patterns: [
        'merci', 'thanks', 'thank you', 'merci beaucoup', 'super merci',
        'parfait', 'génial', 'genial', 'cool', 'top', 'excellent', 'nickel'
      ],
      response: 'Avec plaisir ! 😊\n\nN\'hésitez pas si vous avez d\'autres questions. Je suis là pour vous aider !',
      quickReplies: ['Créer une facture', 'Dashboard', 'Aide']
    },
    {
      category: 'salut',
      patterns: [
        'au revoir', 'bye', 'à bientôt', 'a bientot', 'ciao', 'adieu',
        'bonne journée', 'bonne soirée', 'à plus', 'a plus', 'salut bye'
      ],
      response: 'Au revoir ! 👋\n\nÀ bientôt sur FacturCloud. Bonne continuation !',
      quickReplies: []
    },
    {
      category: 'salut',
      patterns: [
        'ça va', 'ca va', 'comment ça va', 'comment ca va', 'comment vas-tu',
        'tu vas bien', 'la forme', 'quoi de neuf'
      ],
      response: 'Je vais très bien, merci de demander ! 😄\n\nJe suis prêt à répondre à vos questions sur FacturCloud. Que souhaitez-vous savoir ?',
      quickReplies: ['Créer une facture', 'Dashboard', 'Aide']
    },

    // ═══════════════════════════════════════════════════════════════
    // RÉPONSES OUI/NON
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'affirm',
      patterns: [
        'oui', 'yes', 'ouais', 'ok', 'd\'accord', 'daccord', 'bien sûr',
        'absolument', 'exact', 'exactement', 'tout à fait', 'affirmatif',
        'c\'est ça', 'c\'est ca', 'voilà', 'voila'
      ],
      response: 'Parfait ! 👍\n\nQue puis-je faire d\'autre pour vous ?',
      quickReplies: ['Créer une facture', 'Dashboard', 'Aide']
    },
    {
      category: 'negate',
      patterns: [
        'non', 'no', 'nan', 'nope', 'pas vraiment', 'non merci',
        'rien', 'c\'est tout', 'c\'est bon', 'rien d\'autre', 'je n\'ai plus de question'
      ],
      response: 'D\'accord ! 👌\n\nSi vous avez besoin d\'aide plus tard, je suis disponible 24h/24. À bientôt !',
      quickReplies: ['Aide', 'Dashboard']
    },

    // ═══════════════════════════════════════════════════════════════
    // QUESTIONS GÉNÉRIQUES "COMMENT"
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'comment',
      patterns: [
        'comment faire', 'comment', 'comment ça marche', 'comment ca marche',
        'de quelle manière', 'par où commencer', 'par ou commencer',
        'qu\'est-ce que je dois faire', 'que faire', 'quoi faire'
      ],
      response: '🤔 **Que souhaitez-vous faire ?**\n\n**Actions courantes :**\n\n👤 **Compte**\n• Créer un compte\n• Se connecter\n\n📄 **Factures**\n• Créer une facture\n• Voir mes factures\n• Télécharger un PDF\n\n📊 **Autre**\n• Accéder au Dashboard\n• Ajouter un client\n\n**Précisez votre question ou cliquez sur une suggestion !**',
      quickReplies: ['Créer un compte', 'Créer une facture', 'Dashboard', 'Voir mes factures']
    },

    // ═══════════════════════════════════════════════════════════════
    // QUESTIONS "OÙ"
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'ou',
      patterns: [
        'où', 'ou', 'où est', 'ou est', 'où se trouve', 'ou se trouve',
        'où trouver', 'ou trouver', 'dans quelle section', 'quelle page',
        'quel menu', 'à quel endroit', 'a quel endroit'
      ],
      response: '📍 **Où trouver... ?**\n\n**Pages principales :**\n\n📊 **Dashboard** → /dashboard\n📄 **Factures** → /invoices\n👥 **Clients** → /clients\n📦 **Articles** → /articles\n⚙️ **Paramètres** → /settings\n👤 **Profil** → /profile\n🔐 **Connexion** → /login\n\n**Précisez ce que vous cherchez !**',
      quickReplies: ['Dashboard', 'Factures', 'Créer une facture']
    },

    // ═══════════════════════════════════════════════════════════════
    // SÉCURITÉ
    // ═══════════════════════════════════════════════════════════════
    {
      category: 'securite',
      patterns: [
        'sécurité', 'securite', 'sécurisé', 'securise', 'données', 'donnees',
        'confidentialité', 'confidentialite', 'vie privée', 'vie privee',
        'rgpd', 'protection données', 'mes données sont', 'sûr', 'sur'
      ],
      response: '🔒 **Sécurité & Confidentialité :**\n\n**Protection des données :**\n• 🔐 Connexion **HTTPS** sécurisée\n• 🔑 Mots de passe **chiffrés**\n• 💾 Données **sauvegardées** quotidiennement\n• 🇫🇷 Hébergement en **France**\n\n**Conformité :**\n• ✅ **RGPD** compliant\n• ✅ Pas de revente de données\n• ✅ Suppression sur demande\n\n**Bonnes pratiques :**\n• Utilisez un mot de passe fort\n• Déconnectez-vous sur PC partagé\n• Ne partagez pas vos identifiants',
      quickReplies: ['Aide', 'Profil']
    }
  ];

  constructor() {}

  getWelcomeMessage(): ChatMessage {
    return {
      id: `bot-${Date.now()}`,
      content: 'Bienvenue sur **FacturCloud** ! 👋\n\nJe suis votre assistant virtuel. Je peux répondre à toutes vos questions sur :\n\n• 👤 Votre **compte** (inscription, connexion)\n• 📄 Vos **factures** (création, modification, PDF)\n• 👥 Vos **clients** (ajout, SIRET)\n• 📊 Le **Dashboard** (statistiques)\n\n**Posez-moi votre question !**',
      sender: 'bot',
      timestamp: new Date(),
      quickReplies: ['Créer un compte', 'Créer une facture', 'Dashboard', 'Aide']
    };
  }

  processMessage(userMessage: string): ChatMessage {
    const normalizedMessage = this.normalizeText(userMessage);
    
    // Trouver la meilleure correspondance
    const match = this.findBestMatch(normalizedMessage);
    
    if (match) {
      return this.createBotMessage(match.response, match.quickReplies);
    }

    // Message par défaut si aucune correspondance
    return this.createBotMessage(
      '🤔 Je n\'ai pas trouvé de réponse précise à votre question.\n\n**Essayez de reformuler, par exemple :**\n• "Comment créer un compte ?"\n• "Comment faire une facture ?"\n• "Où voir mes factures ?"\n• "C\'est quoi le SIRET ?"\n\nOu choisissez un sujet ci-dessous.',
      ['Créer un compte', 'Créer une facture', 'Dashboard', 'Aide', 'C\'est quoi FacturCloud ?']
    );
  }

  handleQuickReply(reply: string): ChatMessage {
    // Mapper les quick replies aux patterns
    const quickReplyMap: { [key: string]: string } = {
      'Créer un compte': 'comment créer un compte',
      'Comment se connecter ?': 'comment se connecter',
      'Mot de passe oublié': 'mot de passe oublié',
      'J\'ai oublié mon mot de passe': 'mot de passe oublié',
      'Créer une facture': 'comment créer une facture',
      'Voir mes factures': 'voir mes factures',
      'Dashboard': 'dashboard',
      'Aide': 'aide',
      'États des factures': 'états facture',
      'Finaliser': 'finaliser facture',
      'Publier': 'publier facture',
      'Télécharger PDF': 'télécharger pdf',
      'C\'est quoi le SIRET ?': 'c\'est quoi siret',
      'C\'est quoi Factur-X ?': 'factur-x',
      'C\'est quoi un avoir ?': 'avoir',
      'Ajouter un client': 'ajouter client',
      'Ajouter des articles': 'ajouter article',
      'TVA': 'tva',
      'Catalogue': 'catalogue',
      'Supprimer facture': 'supprimer facture',
      'Contacter support': 'contact support',
      'Contacter le support': 'contact support',
      'Profil': 'profil',
      'Paramètres': 'paramètres',
      'Changer mot de passe': 'changer mot de passe',
      'Statistiques': 'statistiques',
      'Factures': 'voir factures',
      'C\'est quoi FacturCloud ?': 'c\'est quoi facturcloud'
    };

    const mappedQuery = quickReplyMap[reply] || reply;
    return this.processMessage(mappedQuery);
  }

  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Enlever accents
      .replace(/[?!.,;:'"«»""'']/g, '') // Enlever ponctuation
      .replace(/\s+/g, ' ') // Normaliser espaces
      .trim();
  }

  private findBestMatch(normalizedMessage: string): KnowledgeEntry | null {
    let bestMatch: KnowledgeEntry | null = null;
    let bestScore = 0;

    for (const entry of this.knowledge) {
      const score = this.calculateScore(normalizedMessage, entry);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }

    // Seuil minimum de pertinence
    return bestScore >= 0.4 ? bestMatch : null;
  }

  private calculateScore(message: string, entry: KnowledgeEntry): number {
    const messageWords = message.split(' ').filter(w => w.length > 2);
    let maxScore = 0;

    for (const pattern of entry.patterns) {
      const patternNorm = this.normalizeText(pattern);
      
      // Score 1: Correspondance exacte du pattern
      if (message.includes(patternNorm)) {
        const score = patternNorm.length / message.length;
        maxScore = Math.max(maxScore, 0.9 + score * 0.1);
        continue;
      }

      // Score 2: Tous les mots du pattern présents dans le message
      const patternWords = patternNorm.split(' ').filter(w => w.length > 2);
      if (patternWords.length > 0) {
        const matchedWords = patternWords.filter(pw => 
          messageWords.some(mw => mw.includes(pw) || pw.includes(mw))
        );
        
        if (matchedWords.length === patternWords.length) {
          // Tous les mots correspondent
          maxScore = Math.max(maxScore, 0.8);
        } else if (matchedWords.length > 0) {
          // Correspondance partielle
          const partialScore = (matchedWords.length / patternWords.length) * 0.6;
          maxScore = Math.max(maxScore, partialScore);
        }
      }
    }

    return maxScore;
  }

  private createBotMessage(content: string, quickReplies?: string[]): ChatMessage {
    return {
      id: `bot-${Date.now()}`,
      content,
      sender: 'bot',
      timestamp: new Date(),
      quickReplies
    };
  }
}
