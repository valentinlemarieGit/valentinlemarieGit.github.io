---
title: Network Manager
resume: Outil de bureau pour inventorier, découvrir et cartographier une infrastructure réseau, avec scan ARP du réseau local et suivi des interventions.
description: >-
  Network Manager : application de bureau en Python (PySide6, SQLite) pour l'inventaire,
  la découverte ARP et la cartographie d'infrastructures réseau, projet personnel de Valentin Le Marie.
statut: Version 0.1 terminée
contexte: Projet personnel
ordre: 1            # ordre d'affichage (1 = en premier)
vedette: true       # true = affiché sur la page d'accueil
technologies: [Python 3.13, PySide6 / Qt, SQLite, ARP / TCP-IP, pytest, PyInstaller, Git]
depot: "https://github.com/valentinlemarieGit/NETWORK-MANAGER"
demo: ""
couverture: /assets/img/projets/network-manager/dashboard.png
image: /assets/img/og-image.png

architecture:
  - couche: Interface
    detail: Fenêtres et pages PySide6 (Qt), graphiques QtCharts, cartographie zoomable
  - couche: Services
    detail: Règles métier, rapprochement scan / inventaire, historique, import CSV
  - couche: Accès aux données
    detail: Requêtes SQL paramétrées, une classe par table
  - couche: Données
    detail: Base SQLite locale, schéma versionné par migrations
  - couche: Découverte
    detail: Interfaces du poste, scan ARP parallèle, constructeurs (registre OUI de l'IEEE)

captures:
  - src: /assets/img/projets/network-manager/discovery.png
    legende: "Network Discovery : scan ARP rapproché de l'inventaire (nouveau, connu, IP modifiée, conflit)"
  - src: /assets/img/projets/network-manager/mapping.png
    legende: Cartographie logique d'un site, regroupée par réseau
  - src: /assets/img/projets/network-manager/inventory.png
    legende: Inventaire des équipements, filtrable par site, réseau, VLAN, type et statut
  - src: /assets/img/projets/network-manager/networks.png
    legende: Réseaux et sous-réseaux, avec le calcul du masque, de la diffusion et de la plage d'hôtes
  - src: /assets/img/projets/network-manager/equipment-history.png
    legende: "Fiche d'un équipement : interventions et modifications enregistrées automatiquement"
  - src: /assets/img/projets/network-manager/dashboard.png
    legende: Tableau de bord, indicateurs et répartition des équipements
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
- Équipements avec **plusieurs interfaces réseau** : un routeur peut appartenir à trois réseaux.
- Le réseau d'une interface est **déduit automatiquement de son adresse IP**, et son VLAN de
  celui du réseau.
- Fiche détaillée, filtres, import et export CSV avec vérification des doublons.

**Découverte réseau**

- Détection des interfaces du poste et proposition de la plage à analyser.
- Scan ARP du réseau local, **sans droits administrateur** : l'application appelle directement
  la fonction Windows `SendARP`, 64 adresses en parallèle.
- Identification du constructeur à partir de l'adresse MAC (registre OUI de l'IEEE).
- Rapprochement avec l'inventaire : appareil nouveau, connu, IP modifiée, conflit d'adresse,
  non détecté. **Rien n'est modifié sans validation de l'utilisateur.**

**Suivi et visualisation**

- Cartographie logique site → réseau ou VLAN → équipements, zoomable et cliquable.
- Tableau de bord : indicateurs, répartitions, évolution du nombre d'appareils détectés.
- Suivi des interventions et **historique automatique** de chaque modification
  (ancienne valeur, nouvelle valeur, origine).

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
- **Qualité** : 181 tests automatisés (pytest), le scan étant testé sur un réseau simulé.
- **Distribution** : exécutable Windows autonome généré avec PyInstaller.

## Limites assumées

Le scan ARP ne voit que le segment réseau local : il ne découvre ni les VLAN, ni les
équipements situés derrière un routeur. Les VLAN sont donc saisis manuellement, et la
cartographie représente les appartenances logiques, sans inventer de câblage physique.

## Prochaines évolutions

- **Optimisation de l'import / export CSV** : un fichier pour les équipements et un fichier
  distinct pour les interventions. L'historique des interventions pourra ainsi être exporté,
  archivé ou réimporté indépendamment de l'inventaire, chaque intervention étant rattachée à
  son équipement.
- Découverte de la topologie physique par SNMP / LLDP, en interrogeant les switchs.
- Découverte IPv6 et noms d'appareils via mDNS.
- Planification de scans réguliers.

## Captures d'écran

{% include captures.html %}
