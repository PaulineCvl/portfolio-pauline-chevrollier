
const filters = document.querySelectorAll(".button");
const boxes = document.querySelectorAll(".portfolio-grid .box");

let filtreEnCours = false;

filters.forEach(filter => {
    filter.addEventListener("click", async () => {

        if (filtreEnCours) return;

        const categorie = filter.id.replace("-button", "");

        filters.forEach(button => {
            button.classList.toggle("active", button === filter);
        });

        filtreEnCours = true;

        // 1. Réinitialiser les animations précédentes
        boxes.forEach(box => {
            box.getAnimations().forEach(animation => animation.cancel());
            box.style.removeProperty("transform");
            box.style.removeProperty("opacity");
        });

        // 2. Enregistrer les positions initiales
        const positionsAvant = new Map();

        boxes.forEach(box => {
            if (!box.classList.contains("hidden")) {
                positionsAvant.set(box, box.getBoundingClientRect());
            }
        });

        // 3. Identifier les box à masquer
        const aMasquer = [];

        boxes.forEach(box => {
            const afficher =
                categorie === "all" ||
                box.dataset.category === categorie;

            if (!afficher && !box.classList.contains("hidden")) {
                aMasquer.push(box);
            }
        });

        // 4. Animer la disparition
        await Promise.all(aMasquer.map(box => {
            return box.animate(
                [
                    { transform: "scale(1)", opacity: 1 },
                    { transform: "scale(0)", opacity: 0 }
                ],
                {
                    duration: 200,
                    easing: "ease-in",
                    fill: "forwards"
                }
            ).finished;
        }));


        // 5. Mettre à jour les classes hidden
        boxes.forEach(box => {
            const afficher =
                categorie === "all" ||
                box.dataset.category === categorie;

            box.classList.toggle("hidden", !afficher);
        });

        // 6. Calculer et animer les déplacements et apparitions
        const animations = [];

        boxes.forEach(box => {

            if (box.classList.contains("hidden")) return;

            const avant = positionsAvant.get(box);
            const apres = box.getBoundingClientRect();

            // Box déjà visible avant le filtrage : déplacement
            if (avant) {
                const x = avant.left - apres.left;
                const y = avant.top - apres.top;

                if (x !== 0 || y !== 0) {
                    animations.push(
                        box.animate(
                            [
                                { transform: `translate(${x}px, ${y}px)` },
                                { transform: "translate(0, 0)" }
                            ],
                            {
                                duration: 450,
                                easing: "cubic-bezier(0.22, 1, 0.36, 1)"
                            }
                        ).finished
                    );
                }
            }

            // Box précédemment masquée : apparition
            else {
                animations.push(
                    box.animate(
                        [
                            { transform: "scale(0.85)", opacity: 0 },
                            { transform: "scale(1)", opacity: 1 }
                        ],
                        {
                            duration: 300,
                            easing: "ease-out"
                        }
                    ).finished
                );
            }
        });

        // 7. Nettoyer les styles d'animation
        boxes.forEach(box => {
            box.style.removeProperty("transform");
            box.style.removeProperty("opacity");
        });

        filtreEnCours = false;
    });
});



document.addEventListener("click", function(event) {

    // OUVERTURE DES MODALES
    // Recherche du bouton "Voir le projet"
    let button = event.target.closest(".open-modale");

    // Si le clic n'est pas sur le bouton, recherche de la box
    if (!button) {
        const box = event.target.closest(".portfolio-grid .box");

        if (box) {
            button = box.querySelector(".open-modale");
        }
    }

    if (button) {
        const numero = button.dataset.modale;
        const modale = document.getElementById("modale-" + numero);

        if (modale) {
            modale.classList.remove("hidden");
            modale.classList.add("show");
        }
    }


    // FERMETURE DES MODALES
    const close = event.target.closest(".close-modale");

    if (close) {
        const modale = close.closest(".modale");

        if (modale) {
            modale.classList.remove("show");
            modale.classList.add("hidden");
        }
    }

    // FERMETURE AU CLIC EN DEHORS DU CONTENU
    if (event.target.classList.contains("modale")) {
        event.target.classList.remove("show");
        event.target.classList.add("hidden");
    }

});


// IMAGES DE LA MODALE ACTUELLEMENT OUVERTE
let imagesActuelles = [];
let indexImageActuelle = 0;


// AJOUT DES FLÈCHES DANS CHAQUE VISIONNEUSE
document.querySelectorAll(".visionneuse").forEach(visionneuse => {

    const precedent = document.createElement("button");
    precedent.type = "button";
    precedent.className = "visionneuse-prev";
    precedent.setAttribute("aria-label", "Image précédente");
    precedent.textContent = "‹";

    const suivant = document.createElement("button");
    suivant.type = "button";
    suivant.className = "visionneuse-next";
    suivant.setAttribute("aria-label", "Image suivante");
    suivant.textContent = "›";

    visionneuse.append(precedent, suivant);
});


// AFFICHER UNE IMAGE
function afficherImage(index) {

    // Calcul de l'index avec navigation en boucle
    indexImageActuelle =
        (index + imagesActuelles.length) % imagesActuelles.length;

    const imageCliquee = imagesActuelles[indexImageActuelle];
    const numero = imageCliquee.dataset.image;

    // Fermer les autres visionneuses
    document.querySelectorAll(".visionneuse").forEach(visionneuse => {
        visionneuse.classList.remove("show");
        visionneuse.classList.add("hidden");
    });

    // Ouvrir la visionneuse correspondant à l'image
    const visionneuse = document.getElementById("visionneuse-" + numero);

    if (!visionneuse) return;

    // Charger l'image si elle n'a pas encore été chargée
    const image = visionneuse.querySelector("img[data-src]");

    if (image) {
        image.src = image.dataset.src;
        image.removeAttribute("data-src");
    }

    // Afficher ou masquer les flèches selon le nombre d'images
    visionneuse.querySelector(".visionneuse-prev").style.display =
        imagesActuelles.length > 1 ? "block" : "none";

    visionneuse.querySelector(".visionneuse-next").style.display =
        imagesActuelles.length > 1 ? "block" : "none";

    visionneuse.classList.remove("hidden");
    visionneuse.classList.add("show");
}


// NAVIGATION AVEC LES FLÈCHES DU CLAVIER
document.addEventListener("keydown", function(event) {

    // Vérifier qu'une visionneuse est actuellement ouverte
    const visionneuseOuverte = document.querySelector(".visionneuse.show");

    if (!visionneuseOuverte || imagesActuelles.length <= 1) return;

    // Flèche gauche : image précédente
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        afficherImage(indexImageActuelle - 1);
    }

    // Flèche droite : image suivante
    if (event.key === "ArrowRight") {
        event.preventDefault();
        afficherImage(indexImageActuelle + 1);
    }

});



// GESTION DES CLICS
document.addEventListener("click", function(event) {

    // OUVERTURE D'UNE IMAGE
    const imageBtn = event.target.closest(".open-visionneuse");

    if (imageBtn) {

        // Récupérer uniquement les images de la modale concernée
        const modale = imageBtn.closest(".modale");

        if (modale) {
            imagesActuelles = Array.from(
                modale.querySelectorAll(".open-visionneuse")
            );

            indexImageActuelle = imagesActuelles.indexOf(imageBtn);

            afficherImage(indexImageActuelle);
        }
    }


    // IMAGE PRÉCÉDENTE
    if (event.target.closest(".visionneuse-prev")) {
        afficherImage(indexImageActuelle - 1);
    }


    // IMAGE SUIVANTE
    if (event.target.closest(".visionneuse-next")) {
        afficherImage(indexImageActuelle + 1);
    }


    // FERMETURE AVEC LA CROIX
    const closeVisionneuse = event.target.closest(".close-visionneuse");

    if (closeVisionneuse) {
        const visionneuse = closeVisionneuse.closest(".visionneuse");

        if (visionneuse) {
            visionneuse.classList.remove("show");
            visionneuse.classList.add("hidden");
            imagesActuelles = [];
        }
    }


    // FERMETURE EN CLIQUANT EN DEHORS DE L'IMAGE
    if (event.target.classList.contains("visionneuse")) {
        event.target.classList.remove("show");
        event.target.classList.add("hidden");
        imagesActuelles = [];
    }

});
