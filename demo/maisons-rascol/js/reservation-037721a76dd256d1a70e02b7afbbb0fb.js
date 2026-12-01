
document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. LOGEMENTS (chargés depuis le serveur)
    // ========================================

    // Plus aucun tarif écrit en dur : noms, capacités et règles de durée
    // viennent de GET /api/logements, le prix de GET /api/devis.
    // Forme : { maison1: { name, capaciteMax, prixAPartirDe, dureeMaxNuits, periodes: [...] } }
    let houses = {};
    let logementsCharges = false;


    // ========================================
    // 2. ELEMENTS HTML
    // ========================================

    const arrivalInput = document.getElementById("arrivee");
    const departureInput = document.getElementById("depart");
    const guestsInput = document.getElementById("personnes");   // total (ou participants pour la salle)
    const adultesInput = document.getElementById("adultes");
    const enfantsInput = document.getElementById("enfants");

    const reservationButton = document.getElementById("reservation-button");

    const dateMessage = document.getElementById("date-message");
    const reservationMessage = document.getElementById("reservation-message");

    const summaryHouse = document.getElementById("summary-house");
    const summaryArrival = document.getElementById("summary-arrival");
    const summaryDeparture = document.getElementById("summary-departure");
    const summaryGuests = document.getElementById("summary-guests");
    const summaryNights = document.getElementById("summary-nights");
    const summaryPrice = document.getElementById("summary-price");

    const calendarDays = document.getElementById("calendar-days");
    const calendarMonth = document.getElementById("calendar-month");
    const previousMonth = document.getElementById("previous-month");
    const nextMonth = document.getElementById("next-month");

    const calendarArrival = document.getElementById("calendar-arrival");
    const calendarDeparture = document.getElementById("calendar-departure");
    const calendarStatus = document.getElementById("calendar-status");


    // ========================================
    // 3. VARIABLES
    // ========================================

    let formulaireVerifie = false;

	let reservationsExistantes = [];
	let reservationsChargees = false;
	
    let currentCalendarDate = new Date();
    currentCalendarDate.setDate(1);
    currentCalendarDate.setHours(0, 0, 0, 0);


    // ========================================
    // 4. OUTILS POUR LES DATES
    // ========================================

    function dateLocale(year, month, day) {
        return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    function convertirDate(dateString) {
        if (!dateString) return null;

        const [year, month, day] = dateString.split("-").map(Number);

        return new Date(year, month - 1, day);
    }

    function formaterDate(dateString) {
        if (!dateString) return "À sélectionner";

        const date = convertirDate(dateString);

        return date.toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    function nombreDeNuits(arrivee, depart) {
        const difference = depart.getTime() - arrivee.getTime();

        return Math.round(difference / (1000 * 60 * 60 * 24));
    }

    // "MM-JJ" d'une date, pour la comparer aux périodes (répétées chaque année)
    function moisJour(date) {
        return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }

    // Même règle que le serveur (CalculTarif.contient) :
    // une période peut passer le 31 décembre (ex. 12-20 → 01-05).
    function periodeContient(periode, date) {
        const jour = moisJour(date);

        if (periode.debut <= periode.fin) {
            return jour >= periode.debut && jour <= periode.fin;
        }

        return jour >= periode.debut || jour <= periode.fin;
    }

    // Durée maximale selon la période du jour d'arrivée, pour le logement choisi
    // (le serveur vérifie de nouveau au moment de la réservation).
    function dureeMaximale(date) {
        const house = houses[obtenirLogement()];

        if (!house) {
            return 14;
        }

        const periode = house.periodes.find(p =>
            p.dureeMaxNuits != null && periodeContient(p, date)
        );

        return periode ? periode.dureeMaxNuits : house.dureeMaxNuits;
    }

    function formaterPrix(montant) {
        return Number(montant).toFixed(2).replace(".", ",") + " €";
    }

    // Date "AAAA-MM-JJ" décalée de n jours
    function decalerDate(dateString, jours) {
        const date = convertirDate(dateString);
        date.setDate(date.getDate() + jours);
        return dateLocale(date.getFullYear(), date.getMonth(), date.getDate());
    }


    // ========================================
    // 4 bis. FORMULE : MAISON / SALLE / LES DEUX
    // ========================================

    // MAISON (par défaut), SALLE ou MAISON_ET_SALLE.
    // Le choix n'existe que pour un logement qui propose une salle (maison principale).
    function obtenirFormule() {
        const house = houses[obtenirLogement()];
        const choix = document.querySelector('input[name="formule"]:checked');

        if (!house || !house.salle || !choix) {
            return "MAISON";
        }
        return choix.value;
    }

    // Salle seule = réservation à la journée.
    // On garde la même logique de dates que la maison : la date "depart" interne
    // est le LENDEMAIN du dernier jour (ex. une journée le 10 → arrivée 10, départ 11).
    function modeJournee() {
        return obtenirFormule() === "SALLE";
    }

    // Dernier jour à afficher : en mode journée, la veille de la date "depart" interne
    function dateFinAffichee() {
        if (!departureInput.value) return "";
        return modeJournee() ? decalerDate(departureInput.value, -1) : departureInput.value;
    }

    // Affiche / masque le choix de formule et adapte les libellés de la page
    function mettreAJourFormule() {

        const bloc = document.getElementById("formule-choix");
        const house = houses[obtenirLogement()];

        if (bloc) {
            bloc.hidden = !(house && house.salle);
        }

        if (house && house.salle) {

            document.querySelectorAll("[data-formule-salle-nom]").forEach(el => {
                el.textContent = house.salle.nom;
            });

            // Maison + salle : prix de la maison + prix de la salle, par nuit
            // (même calcul que le serveur : salle facturée pour chaque nuit du séjour)
            const prixEnsemble = Number(house.prixAPartirDe) + Number(house.salle.prixJour);

            const textes = {
                MAISON: `À la nuit, à partir de ${formaterPrix(house.prixAPartirDe)}`,
                SALLE: `À la journée, ${formaterPrix(house.salle.prixJour)} / jour`,
                MAISON_ET_SALLE: `À la nuit, à partir de ${formaterPrix(prixEnsemble)} (maison ${formaterPrix(house.prixAPartirDe)} + salle ${formaterPrix(house.salle.prixJour)})`
            };

            document.querySelectorAll("[data-formule-prix]").forEach(el => {
                el.textContent = textes[el.dataset.formulePrix] || "";
            });

        } else {

            // Logement sans salle : on revient à la maison seule
            const maison = document.querySelector('input[name="formule"][value="MAISON"]');
            if (maison) maison.checked = true;
        }

        // Libellés : séjour (nuits) ou réunion (journées)
        const journee = modeJournee();

        // Séjour : adultes + enfants ; salle seule : nombre de participants
        const groupeSejour = document.getElementById("groupe-sejour");
        const groupeParticipants = document.getElementById("groupe-participants");
        if (groupeSejour) groupeSejour.hidden = journee;
        if (groupeParticipants) groupeParticipants.hidden = !journee;
        synchroniserTotal();

        const libelles = {
            debut: journee ? "Premier jour" : "Arrivée",
            fin: journee ? "Dernier jour" : "Départ",
            duree: journee ? "Nombre de jours" : "Durée du séjour",
            voyageurs: journee ? "Participants" : "Voyageurs",
            personnes: journee ? "Nombre de participants" : "Nombre de voyageurs"
        };

        document.querySelectorAll("[data-libelle]").forEach(el => {
            const texte = libelles[el.dataset.libelle];
            if (texte) el.textContent = texte;
        });

        // Heures d'arrivée / de départ : uniquement pour un séjour (pas pour la salle seule)
        document.querySelectorAll("[data-horaire-sejour]").forEach(el => {
            el.hidden = journee;
        });
    }


    // ========================================
    // 5. RECUPERATION DU LOGEMENT
    // ========================================

    function obtenirLogement() {

        const logementSelectionne =
            document.querySelector('input[name="logement"]:checked');

        if (logementSelectionne) {
            return logementSelectionne.value;
        }

        const logementSelect = document.getElementById("logement");

        if (logementSelect) {
            return logementSelect.value;
        }

        return "maison1";
    }


    // ========================================
    // 6. MISE A JOUR DU RECAPITULATIF
    // ========================================

    function mettreAJourRecapitulatif() {

        const logement = obtenirLogement();
        const house = houses[logement];

        if (summaryHouse) {
            summaryHouse.textContent = house ? house.name : logement;
        }

        if (summaryArrival) {
            summaryArrival.textContent = formaterDate(arrivalInput.value);
        }

        if (summaryDeparture) {
            summaryDeparture.textContent = formaterDate(dateFinAffichee());
        }

        if (summaryGuests) {
            summaryGuests.textContent = modeJournee()
                ? guestsInput.value
                : texteVoyageurs(nombreAdultes(), nombreEnfants());
        }

        mettreAJourCapacite(house);
    }

    // « 2 adultes, 1 enfant »
    function texteVoyageurs(adultes, enfants) {
        const a = `${adultes} adulte${adultes > 1 ? "s" : ""}`;
        return enfants > 0 ? `${a}, ${enfants} enfant${enfants > 1 ? "s" : ""}` : a;
    }

    function nombreAdultes() {
        return adultesInput ? Math.max(0, Number(adultesInput.value) || 0) : Number(guestsInput.value) || 0;
    }

    function nombreEnfants() {
        return enfantsInput ? Math.max(0, Number(enfantsInput.value) || 0) : 0;
    }

    // Séjour : le total (champ « personnes ») = adultes + enfants.
    // Salle seule : le total est saisi directement (participants).
    function synchroniserTotal() {
        if (!modeJournee() && adultesInput) {
            guestsInput.value = nombreAdultes() + nombreEnfants();
        }
    }


    // Capacité de la maison choisie (lue en base via /api/logements) :
    // total des voyageurs, et nombre d'adultes s'il est limité (maison de chasse : 2).
    function mettreAJourCapacite(house) {

        const info = document.getElementById("capacite-info");

        // Salle seule : capacité de la salle ; sinon : capacité de la maison
        const journee = modeJournee();
        const capacite = !house ? null
            : journee ? (house.salle ? house.salle.capacite : null)
            : house.capaciteMax;
        const adultesMax = !house || journee ? null : house.adultesMax;
        const nomLieu = house && journee && house.salle ? house.salle.nom : (house ? house.name : "");
        const unite = journee ? "participants" : "voyageurs";

        if (capacite && journee) {
            guestsInput.max = capacite;
        } else {
            guestsInput.removeAttribute("max");
        }

        if (adultesInput) {
            const maxAdultes = adultesMax || capacite;
            if (maxAdultes) adultesInput.max = maxAdultes; else adultesInput.removeAttribute("max");
        }

        if (!info) return;

        const total = Number(guestsInput.value);
        const regle = adultesMax
            ? `${nomLieu} : ${capacite} ${unite} maximum, dont ${adultesMax} adultes.`
            : `${nomLieu} : ${capacite} ${unite} maximum.`;

        if (!capacite && !adultesMax) {
            info.textContent = "";
            info.className = "form-note";
        } else if ((capacite && total > capacite) || (adultesMax && nombreAdultes() > adultesMax)) {
            info.textContent = `${regle} Veuillez ajuster le nombre de ${unite}.`;
            info.className = "form-note error";
        } else {
            info.textContent = regle;
            info.className = "form-note";
        }
    }


    // ========================================
    // 7. CALCUL ET VALIDATION DU SEJOUR
    // ========================================

    function calculateStay() {

        const arrivee = convertirDate(arrivalInput.value);
        const depart = convertirDate(departureInput.value);

        const logement = obtenirLogement();
        const house = houses[logement];

        let validDates = false;

        if (!logementsCharges) {
            dateMessage.textContent = "Chargement des logements…";
            dateMessage.className = "form-message";
        }

        else if (!house) {
            dateMessage.textContent = "Veuillez sélectionner un logement valide.";
            dateMessage.className = "form-message error";
        }

        else if (!arrivalInput.value || !departureInput.value) {

            if (modeJournee()) {
                dateMessage.textContent = arrivalInput.value
                    ? "Choisissez le dernier jour, ou cliquez de nouveau sur le même jour pour une seule journée."
                    : "Veuillez sélectionner le ou les jours de réservation de la salle.";
            } else {
                dateMessage.textContent = "Veuillez sélectionner vos dates d'arrivée et de départ.";
            }

            dateMessage.className = "form-message";

        }

        else if (!arrivee || !depart) {

            dateMessage.textContent = "Les dates sélectionnées sont invalides.";
            dateMessage.className = "form-message error";

        }

        else {

            const aujourdHui = new Date();
            aujourdHui.setHours(0, 0, 0, 0);

            const nuits = nombreDeNuits(arrivee, depart);
            const maxNuits = dureeMaximale(arrivee);

            if (arrivee < aujourdHui) {

                dateMessage.textContent = "La date d'arrivée ne peut pas être passée.";
                dateMessage.className = "form-message error";

            }

            else if (depart <= arrivee) {

                dateMessage.textContent = "La date de départ doit être après la date d'arrivée.";
                dateMessage.className = "form-message error";

            }

            else if (nuits > maxNuits) {

                dateMessage.textContent = modeJournee()
                    ? `La durée maximale est de ${maxNuits} jours pour cette période.`
                    : `La durée maximale est de ${maxNuits} nuits pour cette période.`;

                dateMessage.className = "form-message error";

            }

            else {

                dateMessage.textContent = modeJournee()
                    ? `${nuits} jour(s) sélectionné(s).`
                    : `${nuits} nuit(s) sélectionnée(s).`;

                dateMessage.className = "form-message success";

                if (summaryNights) {
                    summaryNights.textContent = nuits;
                }

                // Le prix est demandé au serveur (seule source des tarifs)
                mettreAJourPrix(logement, arrivalInput.value, departureInput.value);

                validDates = true;
            }
        }

        if (!validDates) {

            numeroDevis++; // ignore un calcul de prix encore en cours

            if (summaryNights) {
                summaryNights.textContent = "—";
            }

            if (summaryPrice) {
                summaryPrice.textContent = "—";
            }
        }

        mettreAJourRecapitulatif();

        return validDates;
    }


    // Numéro du dernier calcul de prix demandé (les réponses plus anciennes sont ignorées)
    let numeroDevis = 0;

    async function mettreAJourPrix(logement, arrivee, depart) {

        if (!summaryPrice) return;

        const numero = ++numeroDevis;

        summaryPrice.textContent = "Calcul…";

        const parametres = new URLSearchParams({
            logement: logement,
            arrivee: arrivee,
            depart: depart,
            voyageurs: guestsInput.value || "1",
            formule: obtenirFormule()
        });

        // Séjour : on transmet aussi les adultes (contrôle « 2 adultes max » de la maison de chasse)
        if (!modeJournee()) {
            parametres.set("adultes", String(nombreAdultes()));
        }

        try {

            const response = await fetch("/api/devis?" + parametres, { cache: "no-store" });
            const resultat = await response.json().catch(() => ({}));

            if (numero !== numeroDevis) return;

            if (!response.ok) {
                summaryPrice.textContent = "—";
                dateMessage.textContent = resultat.message || "Impossible de calculer le prix.";
                dateMessage.className = "form-message error";
                return;
            }

            summaryPrice.textContent = formaterPrix(resultat.prixTotal);

        } catch (error) {

            if (numero !== numeroDevis) return;

            console.error("Erreur calcul du prix :", error);
            summaryPrice.textContent = "Indisponible";
        }
    }


    // Charge les logements (noms, « à partir de », règles de durée)
    // et met à jour les cartes de l'étape 1.
    async function chargerLogements() {

        try {

            const response = await fetch("/api/logements", { cache: "no-store" });

            if (!response.ok) {
                throw new Error("Réponse du serveur : " + response.status);
            }

            const logements = await response.json();

            houses = {};

            logements.forEach(l => {
                houses[l.code] = {
                    name: l.nom,
                    capaciteMax: l.capaciteMax,
                    prixAPartirDe: l.prixAPartirDe,
                    adultesMax: l.adultesMax,
                    dureeMaxNuits: l.dureeMaxNuits,
                    periodes: l.periodes || [],
                    salle: l.salle || null
                };
            });

            logementsCharges = true;

            mettreAJourFormule();

            // Cartes de l'étape 1 : nom et prix « à partir de »
            document.querySelectorAll("[data-logement-nom]").forEach(el => {
                const house = houses[el.dataset.logementNom];
                if (house) el.textContent = house.name;
            });

            document.querySelectorAll("[data-logement-prix]").forEach(el => {
                const house = houses[el.dataset.logementPrix];
                if (house) el.textContent = `À partir de ${formaterPrix(house.prixAPartirDe)} / nuit`;
            });

        } catch (error) {

            console.error("Erreur chargement des logements :", error);

            dateMessage.textContent =
                "Impossible de charger les logements. Vérifiez que le serveur est démarré, puis rechargez la page.";
            dateMessage.className = "form-message error";
        }
    }

	
	// ========================================
	// RESERVATIONS EXISTANTES (H2)
	// ========================================

	function estDateReservee(dateString) {

	    return reservationsExistantes.some(reservation => {

	        return dateString >= reservation.dateArrivee
	            && dateString < reservation.dateDepart;

	    });
	}


	// Une date peut servir de DÉPART si toutes les nuits entre l'arrivée choisie
	// et cette date sont libres, et si la durée maximale est respectée.
	// Elle peut donc être le premier jour d'une autre réservation
	// (le jour de départ d'un séjour = le jour d'arrivée du suivant).
	function estDepartPossible(dateString) {

	    const arrivee = arrivalInput.value;

	    // Salle à la journée : le dernier jour est occupé par la réunion,
	    // il doit donc être libre (pas d'exception « jour de départ »).
	    if (modeJournee()) {
	        return false;
	    }

	    if (!arrivee || departureInput.value || dateString <= arrivee) {
	        return false;
	    }

	    const nuits = nombreDeNuits(convertirDate(arrivee), convertirDate(dateString));

	    return nuits <= dureeMaximale(convertirDate(arrivee))
	        && periodeDisponible(arrivee, dateString);
	}


	// arrivee et depart sont des chaînes "AAAA-MM-JJ".
	// On les convertit toutes les deux en dates locales avant de comparer
	// (comparer une Date à une chaîne donnait toujours "faux" : la boucle ne tournait jamais).
	function periodeDisponible(arrivee, depart) {

	    const dateTest = convertirDate(arrivee);
	    const dateFin = convertirDate(depart);

	    while (dateTest < dateFin) {

	        const dateString = dateLocale(
	            dateTest.getFullYear(),
	            dateTest.getMonth(),
	            dateTest.getDate()
	        );

	        if (estDateReservee(dateString)) {
	            return false;
	        }

	        dateTest.setDate(dateTest.getDate() + 1);
	    }

	    return true;
	}


	// Numéro de la dernière demande : si l'utilisateur change de maison
	// pendant un chargement, on ignore la réponse devenue obsolète.
	let numeroChargement = 0;

	// Si les dates déjà choisies sont occupées dans la maison sélectionnée,
	// on les efface pour éviter d'envoyer une période indisponible.
	function verifierSelectionApresChargement() {

	    if (!arrivalInput.value) return;

	    const arriveeOccupee = estDateReservee(arrivalInput.value);

	    const periodeOccupee = departureInput.value
	        && !periodeDisponible(arrivalInput.value, departureInput.value);

	    if (arriveeOccupee || periodeOccupee) {

	        arrivalInput.value = "";
	        departureInput.value = "";

	        calculateStay();
	        reinitialiserVerification();

	        dateMessage.textContent =
	            "Les dates choisies ne sont pas disponibles pour ce logement. Veuillez en sélectionner d'autres.";

	        dateMessage.className = "form-message error";
	    }
	}

	// Message affiché DANS le calendrier (chargement, erreur),
	// pour qu'il soit visible là où l'utilisateur clique.
	function afficherStatutCalendrier(texte, estErreur) {

	    if (!calendarStatus) return;

	    calendarStatus.hidden = !texte;
	    calendarStatus.className = "calendar-status" + (estErreur ? " error" : "");
	    calendarStatus.textContent = texte || "";

	    if (estErreur) {

	        const boutonReessayer = document.createElement("button");

	        boutonReessayer.type = "button";
	        boutonReessayer.className = "calendar-retry";
	        boutonReessayer.textContent = "Réessayer";
	        boutonReessayer.addEventListener("click", chargerReservations);

	        calendarStatus.append(" ", boutonReessayer);
	    }
	}

	// Charge uniquement les dates occupées de la maison sélectionnée
	// (aucune donnée personnelle n'est transmise au navigateur).
	async function chargerReservations() {

	    const numero = ++numeroChargement;
	    const logement = obtenirLogement();

	    // Pendant le chargement, les jours sont désactivés
	    reservationsChargees = false;
	    afficherStatutCalendrier("Chargement des disponibilités…", false);
	    afficherCalendrier();

	    try {

	        const response = await fetch(
	            "/api/disponibilites?logement=" + encodeURIComponent(logement),
	            { cache: "no-store" }
	        );

	        if (!response.ok) {
	            throw new Error("Réponse du serveur : " + response.status);
	        }

	        const periodes = await response.json();

	        // Une demande plus récente a été lancée entre-temps : on ignore celle-ci
	        if (numero !== numeroChargement) return;

	        reservationsExistantes = Array.isArray(periodes)
	            ? periodes
	            : [];

	        reservationsChargees = true;

	        afficherStatutCalendrier("", false);

	        verifierSelectionApresChargement();

	        afficherCalendrier();

	    } catch (error) {

	        if (numero !== numeroChargement) return;

	        console.error("Erreur chargement des disponibilités :", error);

	        afficherStatutCalendrier(
	            "Impossible de charger les disponibilités. Vérifiez que le serveur est démarré, puis réessayez.",
	            true
	        );

	        afficherCalendrier();
	    }
	}

	

    // ========================================
    // 8. CALENDRIER : AFFICHAGE DES JOURS
    // ========================================

    function afficherCalendrier() {

        if (!calendarDays || !calendarMonth) return;

        const year = currentCalendarDate.getFullYear();
        const month = currentCalendarDate.getMonth();

        calendarMonth.textContent =
            new Intl.DateTimeFormat("fr-FR", {
                month: "long",
                year: "numeric"
            }).format(currentCalendarDate);

        const nombreJours = new Date(year, month + 1, 0).getDate();

        let premierJour = new Date(year, month, 1).getDay();

        // Lundi = 0
        premierJour = (premierJour + 6) % 7;

        calendarDays.innerHTML = "";

        // Cases vides avant le premier jour
        for (let i = 0; i < premierJour; i++) {

            const emptyDay = document.createElement("div");

            emptyDay.classList.add("calendar-empty");

            calendarDays.appendChild(emptyDay);
        }

        const aujourdHui = new Date();
        aujourdHui.setHours(0, 0, 0, 0);

        const arrivee = arrivalInput.value;
        // En mode journée (salle), on surligne jusqu'au dernier jour réservé
        const depart = dateFinAffichee();

        // Création des jours du mois
        for (let jour = 1; jour <= nombreJours; jour++) {

            const date = new Date(year, month, jour);
            const dateString = dateLocale(year, month, jour);

            const bouton = document.createElement("button");

            bouton.type = "button";
            bouton.textContent = jour;
            bouton.classList.add("calendar-day");

            bouton.setAttribute("aria-label", formaterDate(dateString));

			if (date <= aujourdHui) {

			    bouton.classList.add("is-past");
			    bouton.disabled = true;

			} else if (!reservationsChargees) {

			    bouton.classList.add("is-unavailable");
			    bouton.disabled = true;

			} else if (estDepartPossible(dateString)) {

			    // Jour occupé par une autre réservation qui COMMENCE ce jour-là :
			    // il reste cliquable comme jour de départ.
			    bouton.classList.add("is-available");

			} else if (estDateReservee(dateString)) {

			    bouton.classList.add("is-reserved");
			    bouton.disabled = true;

			} else {

			    bouton.classList.add("is-available");
			}

            // Date d'arrivée ou de départ sélectionnée
            if (dateString === arrivee || dateString === depart) {

                bouton.classList.remove("is-available");
                bouton.classList.add("is-selected");
            }

            // Jours compris entre l'arrivée et le départ
            if (arrivee && depart && dateString > arrivee && dateString < depart) {

                bouton.classList.remove("is-available");
                bouton.classList.add("is-between");
            }

            // Sélection d'une date
            bouton.addEventListener("click", () => {
                selectionnerDate(dateString);
            });

            calendarDays.appendChild(bouton);
        }

        // Mise à jour des libellés
        if (calendarArrival) {
            calendarArrival.textContent = formaterDate(arrivalInput.value);
        }

        if (calendarDeparture) {
            calendarDeparture.textContent = formaterDate(dateFinAffichee());
        }

        // Désactivation de la navigation vers un mois passé
        const moisActuel = new Date();
        moisActuel.setDate(1);
        moisActuel.setHours(0, 0, 0, 0);

        previousMonth.disabled = currentCalendarDate <= moisActuel;

        previousMonth.style.opacity =
            previousMonth.disabled ? "0.35" : "1";

        previousMonth.style.cursor =
            previousMonth.disabled ? "not-allowed" : "pointer";
    }


    // ========================================
    // 9. SELECTION DES DATES
    // ========================================

    function selectionnerDate(dateString) {

        const date = convertirDate(dateString);

		// Attendre le chargement des réservations
		if (!reservationsChargees) return;

        const aujourdHui = new Date();
        aujourdHui.setHours(0, 0, 0, 0);

        if (date <= aujourdHui) return;

        // Message à afficher APRÈS le recalcul (le recalcul réécrit dateMessage)
        let avertissement = "";

        // ---- Salle seule : sélection de journées (premier jour → dernier jour inclus) ----
        if (modeJournee()) {

            if (estDateReservee(dateString)) {
                dateMessage.textContent = "Cette date est déjà réservée.";
                dateMessage.className = "form-message error";
                return;
            }

            const debut = arrivalInput.value;

            if (debut && !departureInput.value && dateString >= debut) {

                // Dernier jour cliqué → date interne "depart" = lendemain
                const finExclusive = decalerDate(dateString, 1);
                const jours = nombreDeNuits(convertirDate(debut), convertirDate(finExclusive));
                const maxJours = dureeMaximale(convertirDate(debut));

                if (jours <= maxJours && periodeDisponible(debut, finExclusive)) {
                    departureInput.value = finExclusive;
                } else {
                    avertissement = jours > maxJours
                        ? `Maximum ${maxJours} jours pour cette période : nouveau premier jour sélectionné.`
                        : "Cette période chevauche une réservation existante : nouveau premier jour sélectionné.";
                    arrivalInput.value = dateString;
                    departureInput.value = "";
                }

            } else {

                // Premier jour (ou nouvelle sélection)
                arrivalInput.value = dateString;
                departureInput.value = "";
            }

            calculateStay();
            reinitialiserVerification();
            afficherCalendrier();

            if (avertissement) {
                dateMessage.textContent = avertissement;
                dateMessage.className = "form-message error";
            }

            return;
        }

        // ---- Maison (à la nuit) ----

        // Deuxième sélection : départ valide
        if (estDepartPossible(dateString)) {

            departureInput.value = dateString;

        }

        // Date occupée (et non utilisable comme départ) : refusée
        else if (estDateReservee(dateString)) {

            dateMessage.textContent = "Cette date est déjà réservée.";
            dateMessage.className = "form-message error";

            return;
        }

        // Sinon : la date devient la nouvelle arrivée
        else {

            // Expliquer pourquoi ce n'est pas devenu le départ
            if (arrivalInput.value && !departureInput.value && dateString > arrivalInput.value) {

                const maxNuits = dureeMaximale(convertirDate(arrivalInput.value));

                avertissement = periodeDisponible(arrivalInput.value, dateString)
                    ? `Maximum ${maxNuits} nuits pour cette période : nouvelle date d'arrivée sélectionnée.`
                    : "Cette période chevauche une réservation existante : nouvelle date d'arrivée sélectionnée.";
            }

            arrivalInput.value = dateString;
            departureInput.value = "";
        }

        // Recalcule le séjour et redessine le calendrier
        calculateStay();
        reinitialiserVerification();
        afficherCalendrier();

        if (avertissement) {
            dateMessage.textContent = avertissement;
            dateMessage.className = "form-message error";
        }
    }


    // ========================================
    // 10. NAVIGATION DU CALENDRIER
    // ========================================

    previousMonth.addEventListener("click", () => {

        if (previousMonth.disabled) return;

        currentCalendarDate.setMonth(
            currentCalendarDate.getMonth() - 1
        );

        afficherCalendrier();
    });

    nextMonth.addEventListener("click", () => {

        currentCalendarDate.setMonth(
            currentCalendarDate.getMonth() + 1
        );

        afficherCalendrier();
    });


    // ========================================
    // 11. REINITIALISATION DE LA VERIFICATION
    // ========================================

    function reinitialiserVerification() {

        formulaireVerifie = false;

        reservationButton.textContent = "Vérifier ma réservation";

        reservationButton.disabled = false;

        if (reservationMessage) {
            reservationMessage.textContent = "";
            reservationMessage.className = "form-message";
        }
    }


    // ========================================
    // 12. VERIFICATION DES INFORMATIONS
    // ========================================

    function verifierFormulaire() {

        const nom = document.getElementById("nom").value.trim();
        const prenom = document.getElementById("prenom").value.trim();
        const email = document.getElementById("email").value.trim();

        const telephone = document.getElementById("telephone");
        const message = document.getElementById("message");

        const logement = obtenirLogement();

        if (!nom || !prenom || !email) {

            reservationMessage.textContent =
                "Veuillez renseigner votre nom, prénom et adresse e-mail.";

            reservationMessage.className = "form-message error";

            return false;
        }

        const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!emailValide) {

            reservationMessage.textContent =
                "Veuillez saisir une adresse e-mail valide.";

            reservationMessage.className = "form-message error";

            return false;
        }

        if (!houses[logement]) {

            reservationMessage.textContent =
                "Veuillez sélectionner un logement.";

            reservationMessage.className = "form-message error";

            return false;
        }

        synchroniserTotal();

        if (!modeJournee() && nombreAdultes() < 1) {

            reservationMessage.textContent =
                "Au moins un adulte est nécessaire pour réserver un séjour.";

            reservationMessage.className = "form-message error";

            return false;
        }

        if (!guestsInput.value || Number(guestsInput.value) < 1) {

            reservationMessage.textContent =
                "Le nombre de voyageurs doit être supérieur ou égal à 1.";

            reservationMessage.className = "form-message error";

            return false;
        }

        // Adultes (maison de chasse : un couple et 2 enfants)
        const adultesMax = houses[logement].adultesMax;

        if (!modeJournee() && adultesMax && nombreAdultes() > adultesMax) {

            reservationMessage.textContent =
                `${houses[logement].name} peut accueillir au maximum ${adultesMax} adultes.`;

            reservationMessage.className = "form-message error";

            return false;
        }

        // Capacité (si elle est renseignée en base) : salle seule ou maison
        const salleSeule = modeJournee() && houses[logement].salle;
        const capacite = salleSeule
            ? houses[logement].salle.capacite
            : houses[logement].capaciteMax;

        if (capacite && Number(guestsInput.value) > capacite) {

            reservationMessage.textContent = salleSeule
                ? `${houses[logement].salle.nom} peut accueillir au maximum ${capacite} participants.`
                : `${houses[logement].name} peut accueillir au maximum ${capacite} voyageurs.`;

            reservationMessage.className = "form-message error";

            return false;
        }

        if (!calculateStay()) {
            return false;
        }

        if (telephone && !telephone.value.trim()) {

            reservationMessage.textContent =
                "Veuillez renseigner votre numéro de téléphone.";

            reservationMessage.className = "form-message error";

            return false;
        }

        reservationMessage.textContent =
            "Vérification réussie. Vous pouvez continuer.";

        reservationMessage.className = "form-message success";

        return true;
    }


    // ========================================
    // 13. ENVOI DE LA RESERVATION AU BACKEND
    // ========================================

    async function envoyerReservation() {

        const logement = obtenirLogement();

        const telephone = document.getElementById("telephone");
        const message = document.getElementById("message");

        const reservation = {

            logement: logement,

            dateArrivee: arrivalInput.value,

            dateDepart: departureInput.value,

            nombreVoyageurs: Number(guestsInput.value),

            // Séjour : détail adultes / enfants (le serveur recalcule le total)
            nombreAdultes: modeJournee() ? null : nombreAdultes(),

            nombreEnfants: modeJournee() ? null : nombreEnfants(),

            nom: document.getElementById("nom").value.trim(),

            prenom: document.getElementById("prenom").value.trim(),

            email: document.getElementById("email").value.trim(),

            telephone: telephone ? telephone.value.trim() : "",

            message: message ? message.value.trim() : "",

            // MAISON, SALLE ou MAISON_ET_SALLE
            formule: obtenirFormule(),

            // Piège à robots : toujours vide pour un vrai visiteur
            siteWeb: (document.getElementById("siteWeb") || {}).value || ""

            // Le prix n'est pas envoyé : il est calculé par le serveur
            // et renvoyé dans la réponse (resultat.prixTotal).
        };

        reservationButton.disabled = true;
        reservationButton.textContent = "Envoi en cours...";

        try {

            const response = await fetch("/api/reservations", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(reservation)

            });

            // Le serveur renvoie { status, message } en cas d'erreur.
            // Si la réponse n'est pas du JSON (panne, proxy...), on évite une erreur de lecture.
            const resultat = await response.json().catch(() => ({}));

            if (!response.ok) {

                // 409 : les dates viennent d'être prises par quelqu'un d'autre.
                // On recharge les disponibilités pour mettre le calendrier à jour.
                if (response.status === 409) {
                    chargerReservations();
                }

                throw new Error(
                    resultat.message || "Impossible d'enregistrer la réservation."
                );
            }

            reservationMessage.textContent = resultat.reference
                ? `Votre demande de réservation ${resultat.reference} a bien été enregistrée.`
                : "Votre demande de réservation a bien été enregistrée.";

            reservationMessage.className = "form-message success";

            reservationButton.textContent = "Réservation enregistrée";

            // Empêche un nouvel envoi accidentel
            reservationButton.disabled = true;

            console.log("Réservation enregistrée :", resultat);

        } catch (error) {

            console.error("Erreur réservation :", error);

            reservationMessage.textContent =
                error.message || "Une erreur est survenue lors de l'envoi.";

            reservationMessage.className = "form-message error";

            reservationButton.disabled = false;

            reservationButton.textContent = "Réessayer";
        }
    }


    // ========================================
    // 14. EVENEMENT DU BOUTON RESERVATION
    // ========================================

    reservationButton.addEventListener("click", async (event) => {

        event.preventDefault();

        // Première étape : vérification
        if (!formulaireVerifie) {

            if (!verifierFormulaire()) {
                return;
            }

            formulaireVerifie = true;

            reservationButton.textContent = "Continuer vers le paiement";

            return;
        }

        // Deuxième étape : envoi au backend
        await envoyerReservation();
    });


    // ========================================
    // 15. EVENEMENTS DES CHAMPS
    // ========================================

    arrivalInput.addEventListener("change", () => {

        calculateStay();
        afficherCalendrier();
        reinitialiserVerification();

    });

    departureInput.addEventListener("change", () => {

        calculateStay();
        afficherCalendrier();
        reinitialiserVerification();

    });

    // Adultes / enfants : le total est recalculé, puis le prix et la capacité
    [adultesInput, enfantsInput].filter(Boolean).forEach(champ => {

        champ.addEventListener("input", () => {

            synchroniserTotal();
            calculateStay();
            reinitialiserVerification();

        });

    });

    guestsInput.addEventListener("change", () => {

        calculateStay();
        reinitialiserVerification();

    });

    guestsInput.addEventListener("input", () => {

        calculateStay();
        reinitialiserVerification();

    });

    // Change la formule ou le logement : si on passe de la nuit à la journée
    // (ou l'inverse), les dates choisies n'ont plus le même sens → on les efface.
    // Mode (journée ou nuit) en vigueur avant le dernier changement
    let dernierModeJournee = false;

    function appliquerChangementFormule() {

        mettreAJourFormule();

        const modeActuel = modeJournee();

        if (modeActuel !== dernierModeJournee) {
            arrivalInput.value = "";
            departureInput.value = "";
        }

        dernierModeJournee = modeActuel;

        calculateStay();
        reinitialiserVerification();
        afficherCalendrier();
    }

    document.querySelectorAll('input[name="logement"]').forEach(input => {

        input.addEventListener("change", () => {

            // mettreAJourFormule() revient à « maison » si ce logement n'a pas de salle
            appliquerChangementFormule();

            // Chaque maison a son propre calendrier
            chargerReservations();

        });

    });

    // Lien « Voir les disponibilités » de la page Nos maisons : /reservation?logement=maison2
    const logementDemande = new URLSearchParams(window.location.search).get("logement");
    const choixDemande = logementDemande
        && document.querySelector('input[name="logement"][value="' + CSS.escape(logementDemande) + '"]');

    if (choixDemande && !choixDemande.checked) {
        choixDemande.checked = true;
        choixDemande.dispatchEvent(new Event("change"));
    }

    // Maison / salle / les deux (même zone, même calendrier : pas de rechargement)
    document.querySelectorAll('input[name="formule"]').forEach(input => {

        input.addEventListener("change", appliquerChangementFormule);

    });

    const logementSelect = document.getElementById("logement");

    if (logementSelect) {

        logementSelect.addEventListener("change", () => {

            calculateStay();
            reinitialiserVerification();

            // Chaque maison a son propre calendrier
            chargerReservations();

        });
    }

    document.querySelectorAll(
        "#nom, #prenom, #email, #telephone, #message"
    ).forEach(input => {

        input.addEventListener("input", reinitialiserVerification);

    });


    // ========================================
    // 16. INITIALISATION
    // ========================================

	calculateStay();

	mettreAJourRecapitulatif();

	// D'abord les logements (noms, règles), puis leurs disponibilités
	chargerLogements().then(() => {

	    calculateStay();

	    chargerReservations();
	});

});
