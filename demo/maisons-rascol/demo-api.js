// DÉMONSTRATION : remplace le serveur des Maisons Rascol par une simulation dans le navigateur.
//
// Les appels de reservation.js vers /api/... sont interceptés ici :
//   GET  /api/logements       -> les deux maisons et leurs tarifs (copie de la vraie grille)
//   GET  /api/disponibilites  -> quelques séjours fictifs + vos demandes simulées
//   GET  /api/devis           -> prix calculé comme sur le vrai site (nuit par nuit, selon la saison)
//   POST /api/reservations    -> demande « enregistrée » dans CET onglet seulement (sessionStorage)
//
// Rien ne quitte le navigateur : pas de serveur, pas d'e-mail, pas de paiement.

(function () {
    "use strict";

    const LOGEMENTS = [
        {
            code: "maison1", nom: "Maison principale", capaciteMax: 6, adultesMax: null,
            prixAPartirDe: 75, dureeMaxNuits: 14,
            periodes: [
                { libelle: "Haute saison", debut: "07-01", fin: "08-31", prixNuit: 115, dureeMaxNuits: 7 },
                { libelle: "Moyenne saison (juin)", debut: "06-01", fin: "06-30", prixNuit: 90, dureeMaxNuits: 7 },
                { libelle: "Moyenne saison (printemps)", debut: "04-01", fin: "05-31", prixNuit: 90, dureeMaxNuits: null },
                { libelle: "Moyenne saison (automne)", debut: "09-01", fin: "10-31", prixNuit: 90, dureeMaxNuits: null }
            ],
            salle: { nom: "Salle de réunion (ancienne bergerie)", prixJour: 50, capacite: null }
        },
        {
            code: "maison2", nom: "Maison de chasse", capaciteMax: 4, adultesMax: 2,
            prixAPartirDe: 55, dureeMaxNuits: 14,
            periodes: [
                { libelle: "Haute saison", debut: "07-01", fin: "08-31", prixNuit: 85, dureeMaxNuits: 7 },
                { libelle: "Moyenne saison (juin)", debut: "06-01", fin: "06-30", prixNuit: 65, dureeMaxNuits: 7 },
                { libelle: "Moyenne saison (printemps)", debut: "04-01", fin: "05-31", prixNuit: 65, dureeMaxNuits: null },
                { libelle: "Moyenne saison (automne)", debut: "09-01", fin: "10-31", prixNuit: 65, dureeMaxNuits: null }
            ],
            salle: null
        }
    ];

    const CLE_STOCKAGE = "demo-maisons-rascol-reservations";
    const UN_JOUR = 86400000;

    // ---- Dates (au format AAAA-MM-JJ, en heure locale) ----

    function versTexte(date) {
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const j = String(date.getDate()).padStart(2, "0");
        return date.getFullYear() + "-" + m + "-" + j;
    }

    function versDate(texte) {
        const [a, m, j] = texte.split("-").map(Number);
        return new Date(a, m - 1, j);
    }

    function dansJours(n) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return new Date(d.getTime() + n * UN_JOUR);
    }

    // Séjours fictifs, toujours à venir quel que soit le jour de la visite
    function sejoursFictifs(logement) {
        const modeles = logement === "maison2"
            ? [[9, 3], [31, 4], [74, 3], [130, 5]]
            : [[4, 3], [20, 4], [47, 2], [96, 5], [150, 7]];
        return modeles.map(([debut, nuits]) => ({
            dateArrivee: versTexte(dansJours(debut)),
            dateDepart: versTexte(dansJours(debut + nuits))
        }));
    }

    function demandesSimulees() {
        try {
            return JSON.parse(sessionStorage.getItem(CLE_STOCKAGE) || "[]");
        } catch (e) {
            return [];
        }
    }

    function enregistrerDemande(demande) {
        try {
            const toutes = demandesSimulees();
            toutes.push(demande);
            sessionStorage.setItem(CLE_STOCKAGE, JSON.stringify(toutes));
            return toutes.length;
        } catch (e) {
            return 1;
        }
    }

    function periodesOccupees(logement) {
        return sejoursFictifs(logement).concat(
            demandesSimulees().filter(d => d.logement === logement)
                .map(d => ({ dateArrivee: d.dateArrivee, dateDepart: d.dateDepart })));
    }

    function chevauche(logement, arrivee, depart) {
        return periodesOccupees(logement).some(p => arrivee < p.dateDepart && depart > p.dateArrivee);
    }

    // ---- Calcul du prix (même règle que le serveur : nuit par nuit, selon la saison) ----

    function periodeDuJour(logement, date) {
        const mmjj = versTexte(date).slice(5);
        return logement.periodes.find(p => mmjj >= p.debut && mmjj <= p.fin) || null;
    }

    function devis(params) {
        const logement = LOGEMENTS.find(l => l.code === params.get("logement"));
        if (!logement) return erreur(400, "Logement inconnu.");

        const arrivee = params.get("arrivee");
        const depart = params.get("depart");
        const formule = params.get("formule") || "MAISON";
        if (!arrivee || !depart || depart <= arrivee) {
            return erreur(400, "La date de départ doit être après la date d'arrivée.");
        }
        if (arrivee < versTexte(dansJours(0))) {
            return erreur(400, "La date d'arrivée est déjà passée.");
        }

        const nuits = Math.round((versDate(depart) - versDate(arrivee)) / UN_JOUR);
        const avecMaison = formule !== "SALLE";
        const adultes = Number(params.get("adultes") || 0);
        const voyageurs = Number(params.get("voyageurs") || 1);

        if (avecMaison) {
            if (voyageurs > logement.capaciteMax) {
                return erreur(400, logement.nom + " : " + logement.capaciteMax + " personnes maximum.");
            }
            if (logement.adultesMax && adultes > logement.adultesMax) {
                return erreur(400, logement.nom + " : " + logement.adultesMax + " adultes maximum.");
            }
        }

        let prixHebergement = 0;
        let dureeMax = logement.dureeMaxNuits;
        for (let i = 0; i < nuits; i++) {
            const periode = periodeDuJour(logement, new Date(versDate(arrivee).getTime() + i * UN_JOUR));
            prixHebergement += periode ? periode.prixNuit : logement.prixAPartirDe;
            if (periode && periode.dureeMaxNuits) dureeMax = Math.min(dureeMax, periode.dureeMaxNuits);
        }
        if (avecMaison && nuits > dureeMax) {
            return erreur(400, "Séjour limité à " + dureeMax + " nuits pour ces dates.");
        }

        const prixSalle = formule === "MAISON" || !logement.salle ? 0 : nuits * logement.salle.prixJour;
        if (!avecMaison) prixHebergement = 0;

        return ok({
            logement: logement.code, formule, dateArrivee: arrivee, dateDepart: depart,
            nombreNuits: nuits, prixHebergement, prixSalle, prixTotal: prixHebergement + prixSalle
        });
    }

    function reserver(corps) {
        const demande = JSON.parse(corps || "{}");
        if (demande.siteWeb) return erreur(400, "Demande refusée.");

        const params = new URLSearchParams({
            logement: demande.logement, arrivee: demande.dateArrivee, depart: demande.dateDepart,
            voyageurs: String(demande.nombreVoyageurs || 1), formule: demande.formule || "MAISON",
            adultes: String(demande.nombreAdultes || 0)
        });
        const prix = devis(params);
        if (prix.status !== 200) return prix;

        if (chevauche(demande.logement, demande.dateArrivee, demande.dateDepart)) {
            return erreur(409, "Ces dates viennent d'être réservées. Choisissez d'autres dates.");
        }

        // Seules les dates sont gardées (dans cet onglet) : pas de nom, pas d'e-mail
        const numero = enregistrerDemande({
            logement: demande.logement, dateArrivee: demande.dateArrivee, dateDepart: demande.dateDepart
        });
        const reference = "MR-" + demande.dateArrivee.slice(0, 4) + "-" + String(numero).padStart(4, "0")
            + " (simulation : rien n'a été envoyé)";

        return ok({ reference, prixTotal: JSON.parse(prix.body).prixTotal }, 201);
    }

    // ---- Réponses HTTP simulées ----

    function ok(donnees, status) {
        return { status: status || 200, body: JSON.stringify(donnees) };
    }

    function erreur(status, message) {
        return { status, body: JSON.stringify({ status, message }) };
    }

    function repondre(url, options) {
        const params = url.searchParams;
        switch (url.pathname.replace(/^.*\/api\//, "/api/")) {
            case "/api/logements":
                return ok(LOGEMENTS);
            case "/api/disponibilites":
                return ok(periodesOccupees(params.get("logement")));
            case "/api/devis":
                return devis(params);
            case "/api/reservations":
                return reserver(options && options.body);
            default:
                return erreur(404, "Inconnu dans la démonstration.");
        }
    }

    const fetchNavigateur = window.fetch.bind(window);

    window.fetch = function (ressource, options) {
        const adresse = typeof ressource === "string" ? ressource : ressource.url;
        if (!/^\/api\//.test(adresse)) {
            return fetchNavigateur(ressource, options);
        }
        const url = new URL(adresse, window.location.origin);
        const reponse = repondre(url, options);
        // Petit délai, comme un vrai serveur
        return new Promise(resolve => setTimeout(() => resolve(new Response(reponse.body, {
            status: reponse.status,
            headers: { "Content-Type": "application/json" }
        })), 150));
    };
})();
