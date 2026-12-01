// Carte des pages « Aux alentours » (Leaflet + fond OpenStreetMap).
//
// Les données viennent de l'attribut data-carte de <div id="carte"> (JSON préparé par le serveur) :
//   maison, lieu : [latitude, longitude]
//   trajet       : trajet en voiture depuis la maison, liste de [lat, lng] (peut être vide)
//   trace        : parcours à pied ou à vélo, liste de [lat, lng] (peut être vide)

(function () {
    const conteneur = document.getElementById("carte");
    if (!conteneur || typeof L === "undefined") {
        return;
    }

    let donnees;
    try {
        donnees = JSON.parse(conteneur.dataset.carte);
    } catch (e) {
        conteneur.textContent = "Carte indisponible.";
        return;
    }

    const carte = L.map(conteneur, { scrollWheelZoom: false });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(carte);

    const elements = [];

    if (donnees.trajet && donnees.trajet.length > 1) {
        elements.push(L.polyline(donnees.trajet, { color: "#a75e45", weight: 4, opacity: 0.8, dashArray: "8 6" }));
    }
    // Tracé du parcours (un ou plusieurs morceaux) : bleu vif bordé de blanc, pour rester visible
    // sur les forêts (vert) comme sur les routes. Indicatif = pointillés entre villages.
    const morceaux = (donnees.trace || []).filter((m) => m.length > 1);
    if (morceaux.length) {
        // smoothFactor 0 : sans cela, Leaflet efface les petits morceaux (quelques pixels) en vue éloignée
        elements.push(L.polyline(morceaux, { color: "#ffffff", weight: 8, opacity: 0.9, smoothFactor: 0 }));
        elements.push(L.polyline(morceaux, donnees.traceIndicative
            ? { color: "#1d5fd1", weight: 4, opacity: 1, dashArray: "2 9", lineCap: "round", smoothFactor: 0 }
            : { color: "#1d5fd1", weight: 4, opacity: 1, smoothFactor: 0 }));
    }

    // Repères ronds (pas d'image à charger) : vert foncé = maison, terre cuite = lieu
    elements.push(L.circleMarker(donnees.maison, {
        radius: 9, color: "#fff", weight: 2, fillColor: "#344a3c", fillOpacity: 1
    }).bindTooltip(donnees.maisonNom, { permanent: true, direction: "top", offset: [0, -8] }));

    // Lieu distinct de la maison seulement (un parcours qui part de la maison n'a qu'un repère)
    const memeEndroit = donnees.lieu
        && Math.abs(donnees.lieu[0] - donnees.maison[0]) < 0.002
        && Math.abs(donnees.lieu[1] - donnees.maison[1]) < 0.002;

    if (donnees.lieu && !memeEndroit) {
        elements.push(L.circleMarker(donnees.lieu, {
            radius: 9, color: "#fff", weight: 2, fillColor: "#a75e45", fillOpacity: 1
        }).bindTooltip(donnees.lieuNom, { permanent: true, direction: "top", offset: [0, -8] }));
    }

    // Autres lieux de la page (étapes d'un circuit, adresses) : nom au survol, toujours visible s'ils sont peu nombreux
    const reperes = donnees.reperes || [];
    reperes.forEach((r) => {
        elements.push(L.circleMarker(r.position, {
            radius: 8, color: "#fff", weight: 2, fillColor: "#a75e45", fillOpacity: 1
        }).bindTooltip(r.nom, { permanent: reperes.length <= 4, direction: "top", offset: [0, -8] }));
    });

    const groupe = L.featureGroup(elements).addTo(carte);
    if (elements.length > 1) {
        carte.fitBounds(groupe.getBounds(), { padding: [30, 30] });
    } else {
        carte.setView(donnees.maison, 12);   // un seul repère : vue sur les environs
    }

    // Molette active seulement après un clic sur la carte (évite de « piéger » le défilement de la page)
    carte.on("click", () => carte.scrollWheelZoom.enable());
    carte.on("mouseout", () => carte.scrollWheelZoom.disable());
})();
