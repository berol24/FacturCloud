# Factur-X : Explication et Implémentation

## Qu'est-ce que Factur-X ?

**Factur-X** est un format de facture électronique standardisé qui combine :
- **Un fichier PDF** : La facture visuelle lisible par l'humain
- **Un fichier XML** : Les métadonnées structurées lisibles par les machines

C'est un format **mixte** conforme à la norme européenne **EN 16931** pour la facturation électronique.

## Pourquoi Factur-X ?

1. **Interopérabilité** : Les autorités publiques et les entreprises peuvent traiter automatiquement les factures
2. **Conformité légale** : Respect des exigences de déclaration et de suivi
3. **Efficacité** : Traitement automatique sans ressaisie manuelle
4. **Standard européen** : Compatible avec les systèmes de facturation européens

## Comment ça fonctionne ?

### 1. Structure du fichier Factur-X

Le fichier PDF contient :
- La facture visuelle (comme un PDF normal)
- **En pièce jointe** : Le fichier XML avec toutes les métadonnées structurées

### 2. Le XML contient :

- **Informations de la facture** :
  - Numéro de facture
  - Date d'émission
  - Type de document (380 = facture)

- **Informations de l'émetteur (vendeur)** :
  - Nom, email, adresse
  - Identifiants fiscaux

- **Informations du destinataire (acheteur)** :
  - Nom, raison sociale
  - SIRET
  - Adresse complète

- **Lignes de facture** :
  - Description de chaque article
  - Quantité, prix unitaire
  - Taux de TVA
  - Totaux par ligne

- **Totaux** :
  - Total HT
  - Total TVA
  - Total TTC
  - Montant dû

### 3. Profils Factur-X

Il existe plusieurs profils selon le niveau de détail :

- **BASIC** : Informations minimales (celui que nous utilisons)
- **EN16931** : Conforme à la norme européenne complète
- **EXTENDED** : Informations étendues pour besoins spécifiques

## Comment utiliser Factur-X dans notre application ?

### 1. Génération automatique

Quand vous **publiez** une facture :
- Le système génère automatiquement le PDF avec le XML intégré
- Le fichier est conforme au standard Factur-X (profil BASIC)

### 2. Téléchargement

Quand vous téléchargez le PDF d'une facture publiée :
- Vous obtenez un fichier PDF standard
- Le XML est intégré dans le PDF comme pièce jointe
- Les logiciels compatibles Factur-X peuvent extraire le XML automatiquement

### 3. Validation

Vous pouvez valider votre fichier Factur-X sur :
- **Site officiel** : https://www.fnfe-mpe.org/
- Le validateur vérifie la conformité au standard EN 16931

## Structure XML générée

Notre implémentation génère un XML avec :

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice>
  <!-- Contexte du document -->
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  
  <!-- Informations de la facture -->
  <rsm:ExchangedDocument>
    <ram:ID>NUMERO_FACTURE</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime>DATE_EMISSION</ram:IssueDateTime>
  </rsm:ExchangedDocument>
  
  <!-- Transaction commerciale -->
  <rsm:SupplyChainTradeTransaction>
    <!-- Lignes de facture -->
    <ram:IncludedSupplyChainTradeLineItem>
      <!-- Description, quantité, prix, TVA -->
    </ram:IncludedSupplyChainTradeLineItem>
    
    <!-- Informations vendeur/acheteur -->
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>...</ram:SellerTradeParty>
      <ram:BuyerTradeParty>...</ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    
    <!-- Totaux -->
    <ram:ApplicableHeaderTradeSettlement>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <!-- Total HT, TVA, TTC -->
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
```

## Avantages pour votre application

1. **Conformité légale** : Vos factures respectent les standards européens
2. **Intégration facile** : Compatible avec les systèmes comptables
3. **Traitement automatique** : Les autorités peuvent traiter vos factures automatiquement
4. **Traçabilité** : Toutes les informations sont structurées et vérifiables

## Ressources

- **Site officiel Factur-X** : https://www.fnfe-mpe.org/
- **Norme EN 16931** : Standard européen pour la facturation électronique
- **Validateur en ligne** : Disponible sur le site FNFE-MPE

## Notes techniques

- Le XML est encodé en **UTF-8**
- Les caractères spéciaux sont échappés (XML escaping)
- Les montants sont formatés avec 2 décimales
- Les dates sont au format ISO 8601
- La devise est **EUR** (euro)

