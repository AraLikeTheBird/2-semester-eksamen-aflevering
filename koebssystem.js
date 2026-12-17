
//-----------------PROFILE PICTURE PURCHASE SYSTEM-----------------//



// Profile picture index
const pfpSources = {
    pbog: { image: "assets/little-guy-pfp.png", cost: 0 },
    pb1:  { image: "assets/cameleon.png", cost: 1 },
    pb2:  { image: "assets/pinguin.png", cost: 20 },
    pb3:  { image: "assets/mus_og_and.png", cost: 10 },
    pb4:  { image: "assets/dino_pb.png", cost: 5 },
    pb5:  { image: "assets/dog_pb.png", cost: 6 },
    pb6:  { image: "assets/point-icon.svg", cost: 1 }
};



// LOAD SAVED DATA
/* Loads all relevant data from local storage so it can be used in this JS file*/

    // Load unlocked pictures
let unlockedPfps;

try {
    unlockedPfps = JSON.parse(
        localStorage.getItem("unlockedPfps") || '["pbog", "pb1"]'
    );
} catch {
    unlockedPfps = ["pbog", "pb1"];
}

    // Remove invalid picture IDs
unlockedPfps = unlockedPfps.filter(id => pfpSources[id]);

    // Load active picture
let activePfp = localStorage.getItem("activePfp") || "pbog";

    // Make sure the active picture exists
if (!pfpSources[activePfp]) {
    activePfp = "pbog";
}

    // Make sure the active picture is unlocked
if (!unlockedPfps.includes(activePfp)) {
    unlockedPfps.push(activePfp);
}

    // Save corrected data
localStorage.setItem("unlockedPfps", JSON.stringify(unlockedPfps));
localStorage.setItem("activePfp", activePfp);

    // Currently selected picture in purchase modal
let selectedPfpId = null;


// POINTS
/*Pulls the current points, updates the counter after a purchase and saves the point data in local storage

    // Get current points
    /*gets the amount of points*/
    function getPoints() {
        let points = localStorage.getItem("points");

        if (points === null) {
            points = 1;
            localStorage.setItem("points", points);
        }

        points = Number(points);

        return Number.isFinite(points) ? Math.max(0, points) : 0;
    }


    // Update all point counters
    /*updates the point counter*/
    function updatePointCounters() {
        document.querySelectorAll(".point-counter").forEach(counter => {
            counter.textContent = getPoints();
        });
    }


    // Save points
    /* Saves the updated number of points. after a purchase,
       ensures it's not a negative number and stores it in
       localStorage as well as updates all relevant counters and elements*/
    function savePoints(newPoints) {
        newPoints = Math.max(0, Number(newPoints) || 0);

        localStorage.setItem("points", String(newPoints));

        updatePointCounters();
        updateLocks();
    }




// UPDATE PROFILE PICTURES
/* Updates all profile pictures on the website.
   Finds the asset belonging to the  active profile picture.
   Checks that it exists and updates all profile picture
   elements to display the correct image. */

function updateProfilePictures() {
    const picture = pfpSources[activePfp];

    if (!picture) {
        console.error("Active profile picture does not exist:", activePfp);
        return;
    }

    document.querySelectorAll(
        ".profilepicfront, .profilepicture-cosmetics, .profilepicture"
    ).forEach(img => {
        img.src = picture.image;
    });
}




// UPDATE LOCK ICONS
/* Checks which pictures are selected, unlocked, purchasable
   or still too expensive then displays the correct icon based
   on each picture's status. */

function updateLocks() {
    const points = getPoints();

    document.querySelectorAll(".pb-showoff").forEach(img => {
        const pfpId = img.id;
        const picture = pfpSources[pfpId];

        const lockImage = img.closest(".pbbox")
            ?.querySelector(".lock-button-pb .lockpb");

        if (!lockImage || !picture) return;

        // Currently selected picture
        if (activePfp === pfpId) {
            lockImage.src = "assets/checkmark.svg";
        }

        // Already purchased
        else if (unlockedPfps.includes(pfpId)) {
            lockImage.src = "assets/trans.png";
        }

        // Affordable
        else if (points >= picture.cost) {
            lockImage.src = "assets/unlockable.svg";
        }

        // Not enough points
        else {
            lockImage.src = "assets/locked.svg";
        }
    });
}




// SELECT PROFILE PICTURE
/* Selects the chosen profile picture.
   Checks that the picture exists, sets it as the active profile picture
   and saves the selection in localStorage.
   Updates the profile pictures and lock icons on the page. */

function selectPfp(pfpId) {
    if (!pfpSources[pfpId]) return;

    activePfp = pfpId;

    localStorage.setItem("activePfp", activePfp);

    updateProfilePictures();
    updateLocks();
}



// OPEN PROFILE PICTURE MODAL
/* Opens the profile picture purchase modal.
   Updates the picture preview, price and current points.
   If the picture is already unlocked, selects it immediately.
   Otherwise, checks if you can afford it and shows the correct modal. */

function openPfpModal(pfpId) {

    if (!pfpSources[pfpId]) {
        console.error("Profile picture not found:", pfpId);
        return;
    }

    selectedPfpId = pfpId;

    const picture = pfpSources[pfpId];
    const cost = picture.cost;
    const points = getPoints();

    const modal = document.getElementById("pfp-modal");
    const brokeModal = document.getElementById("pfp-broke");

    const preview = document.getElementById("pfp-modal-preview");
    const costText = document.querySelector("#pfp-modal .cost");
    const pointTally = document.querySelector("#pfp-modal .point-counter");

    if (!modal) {
        console.error("Purchase modal not found!");
        return;
    }

    // Update preview
    if (preview) {
        preview.src = picture.image;
    }

    // Update price
    if (costText) {
        costText.textContent = cost;
    }

    // Update points
    if (pointTally) {
        pointTally.textContent = points;
    }

    // Already unlocked: select immediately
    if (unlockedPfps.includes(pfpId)) {
        selectPfp(pfpId);

        modal.style.display = "none";

        if (brokeModal) {
            brokeModal.style.display = "none";
        }

        return;
    }

    // Check affordability
    if (points >= cost) {
        modal.style.display = "block";

        if (brokeModal) {
            brokeModal.style.display = "none";
        }

    } else {
        modal.style.display = "none";

        if (brokeModal) {
            brokeModal.style.display = "block";
        }
    }
}




//UNLOCK PROFILE PICTURE
/* Handles purchasing a profile picture.
   Checks if you have enough points, deducts the cost,
   unlocks the picture and makes it your active profile picture.
   Saves everything so your purchase is remembered. */

const unlockButton = document.getElementById("unlockpfp");

if (unlockButton) {
    unlockButton.addEventListener("click", function () {

        if (!selectedPfpId || !pfpSources[selectedPfpId]) {
            console.error("No valid profile picture selected.");
            return;
        }

        const cost = pfpSources[selectedPfpId].cost;
        const currentPoints = getPoints();

        // Check points again before purchasing
        if (currentPoints < cost) {
            document.getElementById("pfp-modal").style.display = "none";

            const brokeModal = document.getElementById("pfp-broke");

            if (brokeModal) {
                brokeModal.style.display = "flex";
            }

            return;
        }

        // Deduct points
        savePoints(currentPoints - cost);

        // Unlock picture
        if (!unlockedPfps.includes(selectedPfpId)) {
            unlockedPfps.push(selectedPfpId);
        }

        localStorage.setItem(
            "unlockedPfps",
            JSON.stringify(unlockedPfps)
        );

        // Select newly purchased picture
        selectPfp(selectedPfpId);

        // Close modal
        document.getElementById("pfp-modal").style.display = "none";

        console.log("Profile picture purchased:", selectedPfpId);
    });
}




//CLICK LOCK BUTTONS
/* Registers when the "lock" button is interacted with,
   looks for the correct image id and opens the relevant modal*/
document.querySelectorAll(".lock-button-pb").forEach(button => {

    button.addEventListener("click", function () {

        const box = this.closest(".pbbox");
        const picture = box?.querySelector(".pb-showoff");

        if (!picture) return;

        const pfpId = picture.id;

        openPfpModal(pfpId);
    });
});




//CLOSE MODALS
/*Runs the "command" that registers when the buttons responsible
  for closing modals are interacted with*/

document.querySelectorAll(".closeModal").forEach(button => {

    button.addEventListener("click", function () {

        const modal = this.closest("#pfp-modal, #pfp-broke");

        if (modal) {
            modal.style.display = "none";
        }
    });
});




// UPDATE
/* Updates all data relating to the profile picture system,
    so it's all as up to date as possible. Also ensure that
    it always loads*/

updatePointCounters();
updateProfilePictures();
updateLocks();








//DEVELOPER COMMANDS
/* These functions are ONLY meant for testing.
 You can run them in the browser's developer console.
 They let you test the check-in system without
 having to wait until the next calendar day.*/

// SET POINTS
function devSetPoints(amount) {
    if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
        console.error("Enter a valid point amount.");
        return;
    }

    savePoints(Number(amount));
    console.log("Points set to:", getPoints());
}


// RESET ALL THINGS PB
function devReset() {
    savePoints(0);

    unlockedPfps = ["pbog", "pb1"];

    localStorage.setItem(
        "unlockedPfps",
        JSON.stringify(unlockedPfps)
    );

    selectPfp("pbog");

    selectedPfpId = null;

    console.log("Developer reset complete!");
}

// CURRENT GAME DATA
function devStatus() {
    console.log({
        points: getPoints(),
        unlockedPfps: unlockedPfps,
        activePfp: activePfp
    });
}

