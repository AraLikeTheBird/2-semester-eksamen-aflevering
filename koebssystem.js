
////////////////////////////////////////////////////
// PROFILE PICTURE SYSTEM
// Håndterer køb, oplåsning og valg af profilbilleder.
////////////////////////////////////////////////////


// ================================================
// 1. FIND HTML-ELEMENTER
// ================================================

// De to modaler
const pfpModal = document.getElementById("pfp-modal");
const pfpBroke = document.getElementById("pfp-broke");

// Billedet, der vises i køb-modalen
const pfpPreview = document.getElementById("pfp-modal-preview");

// Købsknappen i modalen
const unlockButton = document.getElementById("unlockpfp");

// Alle profilbilleder på profilbilledesiden
const pfpImages = document.querySelectorAll(
    ".pb-showoff[id^='pb']"
);

// Alle luk-knapper i modalerne
const closeButtons = document.querySelectorAll(".closeModal");


// ================================================
// 2. PROFILBILLEDERNES INFORMATION
// ================================================

// Her bestemmer du, hvilke billeder der hører til
// de forskellige ID'er.
//
// Priserne kan ændres individuelt.
//
// Billedernes filnavne skal passe med dine assets.

const pfpSources = {

    pb1: {
        image: "assets/cameleon.png",
        cost: 0
    },

    pb2: {
        image: "assets/pinguin.png",
        cost: 10
    },

    pb3: {
        image: "assets/mus_og_and.png",
        cost: 15
    },

    pb4: {
        image: "assets/dino_pb.png",
        cost: 20
    },

    pb5: {
        image: "assets/dog_pb.png",
        cost: 25
    },

    pb6: {
        image: "assets/point-icon.svg",
        cost: 30
    }

};


// ================================================
// 3. LOAD GEMTE DATA
// ================================================

// Hent brugerens point fra localStorage.
//
// Hvis der ikke findes gemte point endnu,
// bruger vi tallet fra HTML'en.

let points;

if (localStorage.getItem("points") !== null) {

    points = Number(localStorage.getItem("points"));

} else {

    points = Number(
        document.querySelector(".point-counter")?.textContent || 0
    );

}


// Hent de profilbilleder, brugeren allerede har købt.
//
// pb1 er gratis og er derfor låst op fra starten.

let unlockedPfps = JSON.parse(
    localStorage.getItem("unlockedPfps") || '["pb1"]'
);


// Hent det profilbillede, brugeren har valgt.

let activePfp = localStorage.getItem("activePfp") || "pb1";


// Dette holder styr på det billede,
// brugeren aktuelt forsøger at købe.

let selectedPfp = null;


// ================================================
// 4. GEM DATA
// ================================================

function savePfpData() {

    // Gem point
    localStorage.setItem("points", points);

    // Gem købte profilbilleder
    localStorage.setItem(
        "unlockedPfps",
        JSON.stringify(unlockedPfps)
    );

    // Gem det aktive profilbillede
    localStorage.setItem("activePfp", activePfp);

}


// ================================================
// 5. OPDATER POINTS
// ================================================

function updatePoints() {

    // Der kan være flere point-tællere på samme side.
    // Derfor opdaterer vi dem alle.

    document.querySelectorAll(".point-counter").forEach(counter => {

        counter.textContent = points;

    });

    // Gemmer det nye antal point.
    localStorage.setItem("points", points);

}


// ================================================
// 6. OPDATER PROFILBILLEDER
// ================================================

function updateProfilePictures() {

    // Find billedets filsti ud fra det aktive ID.

    const imageSource = pfpSources[activePfp]?.image;

    // Hvis billedet ikke findes, stopper funktionen.
    if (!imageSource) return;


    // Find alle steder, hvor brugerens profilbillede vises.
    //
    // Disse klasser findes på dine forskellige sider:
    //
    // .profilepicfront
    // .profilepicture-cosmetics
    // .profilepicture

    document.querySelectorAll(
        ".profilepicfront, .profilepicture-cosmetics, .profilepicture"
    ).forEach(image => {

        image.src = imageSource;

    });

}


// ================================================
// 7. OPDATER LÅSE
// ================================================

function updateLocks() {

    // Gå igennem alle profilbillederne.

    pfpImages.forEach(image => {

        // Find billedets ID.
        const id = image.id;

        // Find den tilhørende låseknap.
        const lockButton = image
            .closest(".pb-image-wrapper")
            ?.querySelector(".lock-button-pb");

        // Hvis der ikke findes en låseknap,
        // springer vi billedet over.
        if (!lockButton) return;

        // Find SVG-billedet inde i knappen.
        const lockIcon = lockButton.querySelector("img");

        // Hvis billedet allerede er købt,
        // vis unlocked.svg.
        if (unlockedPfps.includes(id)) {

            lockIcon.src = "assets/unlocked.svg";

        } else {

            // Ellers vis locked.svg.
            lockIcon.src = "assets/locked.svg";

        }

    });

}


// ================================================
// 8. ÅBN DEN KORREKTE MODAL
// ================================================

function openPfpModal(image) {

    // Gem hvilket profilbillede brugeren har trykket på.
    selectedPfp = image;

    const id = image.id;

    // Find prisen på profilbilledet.
    const cost = pfpSources[id].cost;


    // --------------------------------------------
    // ER BILLEDET ALLEREDE KØBT?
    // --------------------------------------------

    if (unlockedPfps.includes(id)) {

        // Brugeren skal ikke betale igen.
        // Vi skifter bare det aktive profilbillede.

        activePfp = id;

        savePfpData();

        updateProfilePictures();

        return;

    }


    // --------------------------------------------
    // VIS BILLEDET I MODALEN
    // --------------------------------------------

    pfpPreview.src = pfpSources[id].image;


    // --------------------------------------------
    // OPDATER PRISEN I MODALEN
    // --------------------------------------------

    document.querySelectorAll(".cost").forEach(element => {

        // Vi ændrer kun tekstindholdet.
        // Selve point-ikonet skal ikke ændres.

        if (element.tagName === "SPAN") {

            element.textContent = cost;

        }

    });


    // Opdater pointtallet i modalens tekst.
    updatePoints();


    // --------------------------------------------
    // HAR BRUGEREN NOK POINT?
    // --------------------------------------------

    if (points >= cost) {

        // Nok point = køb-modalen.
        pfpModal.style.display = "flex";

        pfpBroke.style.display = "none";

    } else {

        // For få point = mangler point-modalen.
        pfpModal.style.display = "none";

        pfpBroke.style.display = "flex";

    }

}


// ================================================
// 9. KØB PROFILBILLEDE
// ================================================

unlockButton.addEventListener("click", () => {

    // Kontroller at der er valgt et billede.
    if (!selectedPfp) return;

    const id = selectedPfp.id;

    const cost = pfpSources[id].cost;


    // --------------------------------------------
    // KONTROLLER POINT IGEN
    // --------------------------------------------

    // Dette er ekstra sikkerhed.
    // Vi kontrollerer igen, at brugeren har nok point.

    if (points < cost) {

        pfpModal.style.display = "none";

        pfpBroke.style.display = "flex";

        return;

    }


    // --------------------------------------------
    // TRÆK POINT FRA
    // --------------------------------------------

    points = points - cost;


    // --------------------------------------------
    // LÅS PROFILBILLEDET OP
    // --------------------------------------------

    unlockedPfps.push(id);


    // --------------------------------------------
    // VÆLG DET NYE PROFILBILLEDE
    // --------------------------------------------

    activePfp = id;


    // --------------------------------------------
    // GEM ALLE ÆNDRINGER
    // --------------------------------------------

    savePfpData();


    // --------------------------------------------
    // OPDATER HJEMMESIDEN
    // --------------------------------------------

    updatePoints();

    updateLocks();

    updateProfilePictures();


    // --------------------------------------------
    // LUK MODALEN
    // --------------------------------------------

    pfpModal.style.display = "none";

    selectedPfp = null;

});


// ================================================
// 10. KLIK PÅ PROFILBILLEDERNE
// ================================================

// Vi tilføjer en event listener til hver låseknap.
//
// En event listener betyder, at JavaScript lytter
// efter, om brugeren klikker på knappen.

pfpImages.forEach(image => {

    const lockButton = image
        .closest(".pb-image-wrapper")
        ?.querySelector(".lock-button-pb");

    if (!lockButton) return;


    lockButton.addEventListener("click", () => {

        // Åbn den korrekte modal.
        openPfpModal(image);

    });

});


// ================================================
// 11. LUK MODALERNE
// ================================================

closeButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Luk begge modaler.
        pfpModal.style.display = "none";

        pfpBroke.style.display = "none";

        // Nulstil det valgte billede.
        selectedPfp = null;

    });

});


// ================================================
// 12. START SYSTEMET
// ================================================

// Disse funktioner køres, når siden indlæses.
//
// De sørger for, at hjemmesiden viser de gemte data.

updatePoints();

updateLocks();

updateProfilePictures();

savePfpData();

////////////////////////////////////////////////////
// PROFILE PICTURE SYSTEM - END
////////////////////////////////////////////////////
