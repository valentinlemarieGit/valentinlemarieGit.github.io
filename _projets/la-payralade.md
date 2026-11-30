---
# ---------------------------------------------------------------
#  Fiche projet. Pour ajouter un projet : copier ce fichier,
#  le renommer (ex. mon-projet.md) et adapter les champs.
# ---------------------------------------------------------------
title: La Payralade
resume: Application web de réservation pour un futur projet de maison d'hôtes dans le Tarn.
description: >-
  La Payralade : application web de réservation développée en Java 21 et Spring Boot,
  projet personnel de Valentin Le Marie.
statut: En cours de développement
contexte: Projet personnel
ordre: 1            # ordre d'affichage (1 = en premier)
vedette: true       # true = affiché sur la page d'accueil
technologies: [Java 21, Spring Boot, Thymeleaf, HTML / CSS / JavaScript, H2, Maven]
depot: ""           # lien du dépôt GitHub, ex. https://github.com/valentinlemarieGit/la-payralade
demo: ""            # lien d'une démonstration en ligne (vide = bouton masqué)
couverture: /assets/img/projets/la-payralade/couverture.svg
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
  - src: /assets/img/projets/la-payralade/capture-1.svg
    legende: Liste des hébergements (capture à venir)
  - src: /assets/img/projets/la-payralade/capture-2.svg
    legende: Calendrier des disponibilités (capture à venir)
  - src: /assets/img/projets/la-payralade/capture-3.svg
    legende: Formulaire de réservation et calcul du tarif (capture à venir)
---

## Le besoin

La Payralade est un futur projet de maison d'hôtes dans le Tarn, avec plusieurs hébergements.
L'objectif de l'application est de permettre de consulter les disponibilités de chaque
hébergement, d'enregistrer des réservations et d'obtenir automatiquement le tarif d'un séjour.

C'est aussi un projet d'apprentissage : il me permet de pratiquer le développement Java
moderne sur un cas concret, de la conception des règles métier jusqu'à l'interface.

## Architecture technique

L'application suit une organisation classique en couches : chaque couche a un rôle précis,
ce qui rend le code plus lisible et plus facile à faire évoluer.

{% include architecture.html %}

## Fonctionnalités réalisées

- Gestion de plusieurs hébergements.
- Calendrier de disponibilités.
- Gestion des réservations.
- Calcul automatique des tarifs.
- Validation des dates côté serveur.
- Organisation du backend en contrôleurs et services.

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
