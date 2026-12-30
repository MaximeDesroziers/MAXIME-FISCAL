# MAXIME-FISCAL

Tableau de bord fiscal local pour visualiser des revenus personnels, un patrimoine, une entreprise et des placements.

## Lancer l’application

Ouvrir `index.html` dans un navigateur moderne. Aucune installation ni dépendance n’est requise.

## Fonctionnalités

- Synthèse des revenus globaux et personnels
- Patrimoine brut et net
- Répartition des revenus et évolution patrimoniale
- Présentation de l’entreprise et des placements
- Sélection des exercices disponibles
- Import local de données personnelles depuis un fichier JSON
- Impression ou export via la fonction d’impression du navigateur
- Interface responsive pour ordinateur et mobile

## Import local sécurisé

1. Clique sur **Importer** dans le tableau de bord.
2. Sélectionne un fichier JSON situé sur ta machine, en dehors du dépôt GitHub.
3. Le navigateur lit le fichier localement et met le tableau de bord à jour.

L’import n’effectue aucun appel réseau. Les données importées ne sont ni transmises, ni enregistrées dans le navigateur, ni écrites dans Git. Elles restent en mémoire uniquement et sont effacées au rechargement de la page.

**Ne committe jamais tes données personnelles.** Ce dépôt est public. Les identifiants, mots de passe et clés API ne doivent jamais être ajoutés au tableau de bord.

## Format JSON

Copie cet exemple fictif dans un fichier local, puis remplace les valeurs par les tiennes. Chaque exercice doit contenir tous les champs indiqués. `history` contient cinq montants annuels, le dernier correspondant à l’exercice.

```json
{
  "2025": {
    "personalIncome": 48500,
    "businessIncome": 36000,
    "investmentIncome": 7200,
    "realEstate": 420000,
    "financialAssets": 85000,
    "businessValue": 190000,
    "otherAssets": 24000,
    "debts": 65000,
    "companyName": "Mon entreprise fictive",
    "companyDescription": "Description fictive",
    "placementLabel": "Mes placements fictifs",
    "placementValue": 62000,
    "placementPerformance": 8.4,
    "history": [520000, 565000, 610000, 665000, 719000]
  }
}
```

Le fichier ne doit pas dépasser 1 Mo. Les montants doivent être des nombres positifs ou nuls, sauf `placementPerformance`, qui peut être négative.

## Données de démonstration

Sans import, toutes les valeurs sont fictives. L’application ne constitue pas un conseil fiscal.
