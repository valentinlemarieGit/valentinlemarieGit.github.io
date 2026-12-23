---
title: Network Manager
resume: Outil de bureau pour inventorier, découvrir et cartographier une infrastructure réseau, avec scan ARP, câbles détectés par LLDP et suivi des interventions.
description: >-
  Network Manager : application de bureau en Python (PySide6, SQLite) pour l'inventaire,
  la découverte (ARP, LLDP / SNMP) et la cartographie d'infrastructures réseau, projet personnel de Valentin Le Marie.
statut: Version 0.2 disponible
contexte: Projet personnel
ordre: 1            # ordre d'affichage (1 = en premier)
vedette: true       # true = affiché sur la page d'accueil
technologies: [Python 3.13, PySide6 / Qt, SQLite, ARP / TCP-IP, SNMP / LLDP, pytest, PyInstaller, Git, GitHub Actions]
depot: "https://github.com/valentinlemarieGit/NETWORK-MANAGER"
demo: ""
couverture: /assets/img/projets/network-manager/dashboard.png
image: /assets/img/og-image.png

architecture:
  - couche: Interface
    detail: Fenêtres et pages PySide6 (Qt), graphiques QtCharts, cartographie zoomable, thèmes clair et sombre
  - couche: Services
    detail: Règles métier, rapprochement scan / inventaire, historique, import CSV, sauvegardes
  - couche: Accès aux données
    detail: Requêtes SQL paramétrées, une classe par table
  - couche: Données
    detail: Base SQLite locale, schéma versionné par migrations
  - couche: Découverte
    detail: Interfaces du poste, scan ARP parallèle, voisins IPv6, LLDP par SNMP, constructeurs (registre OUI de l'IEEE)

captures:
  - src: /assets/img/projets/network-manager/discovery.png
    legende: "Network Discovery : scan ARP rapproché de l'inventaire (nouveau, connu, IP modifiée, conflit)"
  - src: /assets/img/projets/network-manager/mapping.png
    legende: Cartographie d'un site, regroupée par réseau, avec les câbles et les ports détectés par LLDP
  - src: /assets/img/projets/network-manager/inventory.png
    legende: Inventaire des équipements, filtrable par site, réseau, VLAN, type et statut
  - src: /assets/img/projets/network-manager/networks.png
    legende: Réseaux et sous-réseaux, avec le calcul du masque, de la diffusion et de la plage d'hôtes
  - src: /assets/img/projets/network-manager/equipment-history.png
    legende: "Fiche d'un équipement : interventions et modifications enregistrées automatiquement"
  - src: /assets/img/projets/network-manager/dashboard.png
    legende: Tableau de bord, indicateurs et répartition des équipements
  - src: /assets/img/projets/network-manager/transfer.png
    legende: "Page Import / Export : équipements et interventions en CSV, cartographie en PDF"
  - src: /assets/img/projets/network-manager/restore.png
    legende: "Restauration d'une sauvegarde : date, motif et contenu de chaque copie"
  - src: /assets/img/projets/network-manager/mapping-dark.png
    legende: Thème sombre
---

## Le besoin

Tenir à jour l'inventaire d'un réseau est une tâche fastidieuse : quels équipements sont
présents, avec quelle adresse IP, dans quel réseau, sur quel site ? Network Manager répond à
ce besoin avec un outil local, sans serveur à installer.

Le principe : l'application **découvre automatiquement les appareils** présents sur le
réseau local, les **compare à l'inventaire**, puis l'utilisateur choisit ceux à importer et
complète leurs informations. Les sites, réseaux et VLAN sont ensuite représentés sur une
cartographie, et chaque équipement garde l'historique de ses interventions.

Ce projet réunit mes deux parcours : l'exploitation réseau (adressage, sous-réseaux, VLAN,
ARP) et le développement d'une application complète, de la base de données à l'interface.

## Architecture technique

L'application est organisée en couches : l'interface n'exécute jamais de SQL, et les règles
métier ne dépendent pas de l'interface, ce qui permet de les tester sans ouvrir de fenêtre.

{% include architecture.html %}

## Fonctionnalités réalisées

**Inventaire et référentiels**

- Sites, réseaux (notation CIDR validée, sous-réseaux, détection des chevauchements) et VLAN.
- Équipements avec **plusieurs interfaces réseau**, en IPv4 et en IPv6 : un routeur peut
  appartenir à trois réseaux.
- Le réseau d'une interface est **déduit automatiquement de son adresse IP**, et son VLAN de
  celui du réseau.
- Fiche détaillée, filtres.

**Découverte réseau**

- Détection des interfaces du poste et proposition de la plage à analyser.
- Scan ARP du réseau local, **sans droits administrateur** : l'application appelle directement
  la fonction Windows `SendARP`, 64 adresses en parallèle.
- **Scans automatiques** (de 15 minutes à 4 heures), avec une alerte quand un nouvel appareil apparaît.
- Identification du constructeur à partir de l'adresse MAC (registre OUI de l'IEEE), et
  adresses **IPv6** lues dans la table des voisins de Windows.
- Rapprochement avec l'inventaire : appareil nouveau, connu, IP modifiée, conflit d'adresse,
  non détecté. **Rien n'est modifié sans validation de l'utilisateur.**
- **Câbles par LLDP / SNMP** : lecture des voisins annoncés par les switchs, routeurs et bornes
  Wi-Fi (SNMP v2c, lecture seule), avec le port de chaque côté.

**Suivi et visualisation**

- Cartographie site → réseau ou VLAN → équipements, avec les câbles détectés, zoomable et cliquable.
- Tableau de bord : indicateurs, répartitions, évolution du nombre d'appareils détectés.
- Suivi des interventions et **historique automatique** de chaque modification
  (ancienne valeur, nouvelle valeur, origine).
- Thème clair, sombre ou selon Windows.

**Échanges et protection des données**

- **Import / export CSV en deux fichiers distincts** : les équipements d'un côté, les
  interventions de l'autre. Chaque ligne est validée avant l'import et les doublons sont détectés.
- **Export PDF** de la cartographie et des fiches d'équipement.
- **Sauvegarde imposée avant chaque import** : si la copie échoue, l'import est annulé. Une
  sauvegarde se restaure depuis les paramètres, et la base remplacée est elle-même conservée.

## Essayer l'application

L'application contient un **mode démonstration** : une base fictive complète (3 sites,
11 équipements, des câbles, des scans et des interventions) s'ouvre dans une fenêtre séparée,
sans toucher aux données de l'utilisateur.

1. Télécharger l'archive Windows depuis les
   [versions publiées sur GitHub](https://github.com/valentinlemarieGit/NETWORK-MANAGER/releases).
2. La décompresser et lancer `NetworkManager.exe` : rien d'autre à installer.
3. Ouvrir **Paramètres → Lancer la démonstration**.

L'exécutable n'est pas signé : Windows peut afficher un avertissement au premier lancement.

## Choix techniques

- **Python et PySide6 (Qt)** : Python est le langage de référence de l'automatisation réseau,
  et Qt un framework d'applications de bureau professionnel.
- **SQLite** : une vraie base relationnelle dans un seul fichier, sans serveur. Les règles
  d'intégrité sont aussi garanties par la base : contraintes, clés étrangères, index uniques
  (une adresse MAC unique, une IP unique par réseau).
- **Adresses stockées aussi en entiers** : trouver le réseau qui contient une IP devient une
  simple comparaison de nombres, accélérée par un index.
- **Scan dans un thread séparé** : l'interface reste utilisable pendant l'analyse, avec
  progression et annulation.
- **Sécurité du scan** : seules les plages privées du réseau local du poste sont autorisées,
  avec une taille maximale.
- **SNMP en lecture seule** : la communauté est demandée à chaque recherche et n'est jamais enregistrée.
- **Restauration sûre** : la sauvegarde est contrôlée et mise à jour sur une copie temporaire ; la
  base en cours n'est remplacée qu'à la fin, en une seule transaction.
- **Qualité** : 289 tests automatisés (pytest), relancés sur un Windows neuf à
  chaque envoi sur GitHub. Le scan est testé sur un réseau simulé, et le client SNMP face à un agent SNMP local.
- **Distribution** : exécutable Windows autonome généré avec PyInstaller. À chaque nouvelle version,
  GitHub Actions le construit, vérifie qu'il démarre, puis le publie avec son empreinte SHA-256.

## Limites assumées

Le scan ARP ne voit que le segment réseau local : il ne découvre ni les VLAN, ni les
équipements situés derrière un routeur. Les VLAN sont donc saisis manuellement.

Les câbles ne sont dessinés que s'ils sont annoncés par LLDP, jamais supposés. Cette lecture
demande des équipements administrables avec SNMP activé ; elle a été validée avec des
équipements simulés, pas encore sur un switch réel.

## Prochaines évolutions

- SNMP v3 (échanges authentifiés et chiffrés) et lecture des VLAN des ports de switch.
- Réseaux IPv6 déclarés par site, et noms d'appareils via mDNS.
- Surveillance en arrière-plan, avec notification Windows.

## Captures d'écran

{% include captures.html %}
