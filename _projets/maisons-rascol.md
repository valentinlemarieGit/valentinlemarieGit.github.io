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
technologies: [Java 21, Spring Boot, Spring Data JPA, Spring Security, Thymeleaf, H2, Maven, JUnit / MockMvc, HTML / CSS / JavaScript, Leaflet / OpenStreetMap]
depot: ""           # lien du dépôt GitHub, ex. https://github.com/valentinlemarieGit/maisons-rascol
demo: "/demo/maisons-rascol/"   # démo statique (simulation dans le navigateur), dossier demo/ du portfolio
couverture: /assets/img/projets/maisons-rascol/accueil.jpg
image: /assets/img/og-image.png

architecture:
  - couche: Présentation
    detail: Pages Thymeleaf, HTML, CSS et JavaScript, carte Leaflet
  - couche: Contrôleurs
    detail: Contrôleurs Spring MVC, DTO, validation des formulaires (Bean Validation), gestion centralisée des erreurs
  - couche: Services
    detail: Règles métier, disponibilités, réservations, calcul des tarifs, notifications par e-mail
  - couche: Accès aux données
    detail: Entités JPA et repositories Spring Data JPA
  - couche: Données
    detail: Base H2 en mode fichier, configuration par profils (local / production)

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
de réunion. L'application joue deux rôles. Pour les voyageurs, c'est un site vitrine qui permet
de consulter les disponibilités, de réserver en ligne et d'obtenir automatiquement le tarif
d'un séjour. Pour le propriétaire, c'est un outil de gestion sécurisé qui permet de suivre,
confirmer ou annuler les réservations et de régler les tarifs sans toucher au code.

C'est aussi un projet d'apprentissage : il me permet de pratiquer le développement Java
moderne sur un cas concret, de la modélisation des données et des règles métier jusqu'à
l'interface, en passant par la sécurité et les tests.

## Méthode de travail

J'ai commencé par remettre à jour mes connaissances en Java et en Spring Boot, puis j'ai posé
seul les fondations de l'application : l'organisation du code en packages par couche
(contrôleurs, services, repositories, entités, DTO) et les premiers services métier.
L'assistant d'intelligence artificielle Claude n'est intervenu que tardivement, une fois
ces bases construites.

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

- Espace d'administration protégé par authentification.
- Suivi des réservations avec statuts : en attente de paiement, confirmée, annulée.
- Réglage des logements, des saisons et des tarifs sans modifier le code.
- Alertes par e-mail à chaque nouvelle demande de réservation, accusé de réception au voyageur.

## Choix techniques

- **Java 21 et Spring Boot** : un socle standard en entreprise, qui reprend les bases JEE
  apprises en formation.
- **Architecture en couches** : contrôleurs Spring MVC, services métier, repositories ; les
  données échangées avec les pages passent par des **DTO**, distincts des entités.
- **Spring Data JPA** : les entités (logements, périodes tarifaires, réservations) sont
  persistées sans écrire de SQL ; les repositories fournissent les requêtes courantes.
- **Thymeleaf** : les pages sont générées côté serveur, ce qui garde l'application simple
  (pas de framework JavaScript séparé).
- **Validation côté serveur** (Bean Validation) : les dates et les formulaires sont contrôlés
  par le backend, et non uniquement dans le navigateur, pour éviter les réservations
  incohérentes ; les erreurs sont traitées par un gestionnaire centralisé.
- **Spring Security** : connexion à l'administration, cookies de session sécurisés
  (HttpOnly, Secure, SameSite) et **limitation de fréquence** contre les robots
  (demandes de réservation par adresse IP, tentatives de mot de passe).
- **Spring Mail** : notifications automatiques au propriétaire et aux voyageurs.
- **Profils Spring** (local / production) : en production, la console H2 et le détail des
  erreurs sont désactivés, et la base est configurable par variables d'environnement.
- **Tests automatisés** (JUnit, MockMvc) : calcul des tarifs, chevauchement des réservations,
  sécurité, e-mails et contrôleurs.
- **Maven** : gestion des dépendances et de la construction du projet.

## Prochaines évolutions

<!-- À VALIDER : liste indicative, à adapter selon les priorités réelles du projet -->

- Élargir la couverture des tests automatisés.
- Passer à un serveur de base de données pour la mise en production.
- Mise en ligne d'une version de démonstration.

## Captures d'écran

{% include captures.html %}
