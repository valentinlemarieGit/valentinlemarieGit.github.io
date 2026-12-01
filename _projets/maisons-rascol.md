---
# ---------------------------------------------------------------
#  Fiche projet. Pour ajouter un projet : copier ce fichier,
#  le renommer (ex. mon-projet.md) et adapter les champs.
# ---------------------------------------------------------------
title: Maisons Rascol
resume: Site et application de réservation pour un futur projet de maisons d'hôtes dans le Tarn, avec un espace d'administration.
description: >-
  Maisons Rascol : application web de réservation développée en Java 21 et Spring Boot,
  projet personnel de Valentin Le Marie.
statut: En cours de développement
contexte: Projet personnel
ordre: 2            # ordre d'affichage (1 = en premier)
vedette: true       # true = affiché sur la page d'accueil
technologies: [Java 21, Spring Boot, Thymeleaf, HTML / CSS / JavaScript, H2, Maven, Leaflet / OpenStreetMap]
depot: ""           # lien du dépôt GitHub, ex. https://github.com/valentinlemarieGit/maisons-rascol
demo: ""            # lien d'une démonstration en ligne (vide = bouton masqué)
couverture: /assets/img/projets/maisons-rascol/accueil.jpg
image: /assets/img/og-image.png

architecture:
  - couche: Présentation
    detail: Pages Thymeleaf, HTML, CSS et JavaScript
  - couche: Contrôleurs
    detail: Réception des requêtes et des formulaires, routage des pages
  - couche: Services
    detail: Règles métier, disponibilités, réservations, tarifs, validation des dates
  - couche: Données
    detail: Base H2 embarquée

captures:
  - src: /assets/img/projets/maisons-rascol/reservation.jpg
    legende: Réservation, calendrier des disponibilités (dates réservées et indisponibles)
  - src: /assets/img/projets/maisons-rascol/tarifs.jpg
    legende: Tarifs par logement et par saison
  - src: /assets/img/projets/maisons-rascol/aux-alentours.jpg
    legende: Page « Aux alentours » avec les lieux à visiter
  - src: /assets/img/projets/maisons-rascol/fiche-lieu-carte.jpg
    legende: Fiche d'un lieu avec carte interactive et trajet depuis la maison
  - src: /assets/img/projets/maisons-rascol/admin-reservations.jpg
    legende: "Administration : suivi des réservations et de leur statut"
  - src: /assets/img/projets/maisons-rascol/admin-tarifs.jpg
    legende: "Administration : réglage des logements, saisons et tarifs"
---

## Le besoin

Maisons Rascol est un futur projet de maisons d'hôtes dans le Tarn : deux maisons et une salle
de réunion. L'application sert à la fois de site
vitrine pour les voyageurs et d'outil de gestion pour le propriétaire : consulter les
disponibilités, réserver en ligne, obtenir automatiquement le tarif d'un séjour, puis suivre
et confirmer les réservations.

C'est aussi un projet d'apprentissage : il me permet de pratiquer le développement Java
moderne sur un cas concret, de la conception des règles métier jusqu'à l'interface.

## Architecture technique

L'application suit une organisation classique en couches : chaque couche a un rôle précis,
ce qui rend le code plus lisible et plus facile à faire évoluer.

{% include architecture.html %}

## Fonctionnalités réalisées

**Côté voyageurs**

- Présentation des logements, des tarifs et des conditions de séjour.
- Réservation en plusieurs étapes : choix du logement (maison, salle ou les deux),
  calendrier des disponibilités, nombre de voyageurs, coordonnées.
- Calcul automatique du tarif selon la saison ; un séjour à cheval sur deux saisons est
  facturé nuit par nuit.
- Règles de réservation contrôlées côté serveur : durée maximale selon la période,
  capacité maximale de chaque logement.
- Pages « Aux alentours » : lieux à visiter et randonnées, avec carte interactive
  (Leaflet / OpenStreetMap) et trajet depuis la maison.

**Côté administration**

- Suivi des réservations avec statuts : en attente de paiement, confirmée, annulée.
- Réglage des logements, des saisons et des tarifs sans modifier le code.
- Alertes par e-mail à chaque nouvelle demande de réservation.

## Choix techniques

- **Java 21 et Spring Boot** : un socle standard en entreprise, qui reprend les bases JEE
  apprises en formation.
- **Thymeleaf** : les pages sont générées côté serveur, ce qui garde l'application simple
  (pas de framework JavaScript séparé).
- **H2** : base de données embarquée, pratique pendant le développement.
- **Maven** : gestion des dépendances et de la construction du projet.
- **Validation côté serveur** : les dates sont contrôlées par le backend, et non uniquement
  dans le navigateur, pour éviter les réservations incohérentes.

## Prochaines évolutions

<!-- À VALIDER : liste indicative, à adapter selon les priorités réelles du projet -->

- Ajout de tests automatisés sur les règles de réservation et de tarifs.
- Passage à une base de données persistante pour la mise en production.
- Mise en ligne d'une version de démonstration.

## Captures d'écran

{% include captures.html %}
