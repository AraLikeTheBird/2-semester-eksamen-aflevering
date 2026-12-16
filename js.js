

//GET HTML ELEMENTS
const handle = document.getElementById("handle");
const swipeIcon = document.getElementById("buttonicon")
const container = document.getElementById("swipe");

const swipeText = container.querySelector(".swipe-text");
const streakCounter = document.querySelector(".streak-counter");
const pointCounter = document.querySelector(".point-counter");
const pointsOverlay = document.getElementById("pointsOverlay");


//LOAD SAVED DATA
    // Load the saved streak.
    // If there is no saved streak, use the number from the HTML.
let streak;
if (localStorage.getItem("streak") !== null) {
    streak = Number(localStorage.getItem("streak"));
} else {
    streak = Number(streakCounter.textContent);
}

    //Load the saved points.
let points;
if (localStorage.getItem("points") !== null) {
    points = Number(localStorage.getItem("points"));
} else {
    points = Number(pointCounter.textContent);
}

    //Load the last check-in date.
let lastCheckin = localStorage.getItem("lastCheckin");

    //Show the saved numbers on the website.
streakCounter.textContent = streak;
pointCounter.textContent = points;



//VARIABLES FOR SWIPING
let dragging = false;
let startX = 0;
let currentX = 0;
let checkingIn = false;


//DATE FUNCTIONS

    //Get today's date.
function getToday() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}


    //Get yesterday's date.
function getYesterday() {

    const date = new Date();

    // Subtract one day.
    date.setDate(date.getDate() - 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}


// ==========================================
// 5. CHECK-IN STATUS
// ==========================================

// Check if the user has already checked in today.

function hasCheckedInToday() {
    return lastCheckin === getToday();
}


// Decide how the swipe button should look when the page loads.
function updateSwipeStatus() {

        if (hasCheckedInToday()) {

            swipeText.textContent = "Du er tjekket ind";

            handle.disabled = true;

            // Restore the completed colours
            container.classList.add("checked-in");
            handle.classList.add("checked-in");

            // Move button to the right
            moveButtonToEnd();

        } else {

            swipeText.textContent = "Tjek ind";

            handle.disabled = false;

            // Remove the completed colours
            container.classList.remove("checked-in");
            handle.classList.remove("checked-in");

            currentX = 0;
            handle.style.left = "5px";
            handle.style.transform = "rotate(0deg)";
        }
}


// Run this when the page loads.

updateSwipeStatus();


// ==========================================
// 6. START SWIPING
// ==========================================

handle.addEventListener("pointerdown", (e) => {

    // Don't allow another check-in today.
    if (hasCheckedInToday() || checkingIn) return;

    dragging = true;

    // Remember where the finger started.
    startX = e.clientX;

    // Keep tracking the finger while dragging.
    handle.setPointerCapture(e.pointerId);
});


// ==========================================
// 7. MOVE THE SWIPE BUTTON
// ==========================================

handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;

    const maxRotation = 360;
    const maxDistance = container.clientWidth - handle.offsetWidth - 10;

    const rotation = (currentX / maxDistance) * maxRotation;

    handle.style.transform = `rotate(${rotation}deg)`;

    // Calculate how far the button can move.
    const max = container.clientWidth - handle.offsetWidth - 10;

    // Calculate how far the finger has moved.
    const movement = e.clientX - startX;

    startX = e.clientX;

    // Update the button's position.
    currentX = Math.max(0, Math.min(currentX + movement, max));

    handle.style.left = (currentX + 5) + "px";
});


// ==========================================
// 8. FINISH SWIPING
// ==========================================

function finishSwipe() {

    if (!dragging) return;

    dragging = false;

    const max = container.clientWidth - handle.offsetWidth - 10;

    // The user must swipe at least 85% of the distance.
    if (currentX >= max * 0.85) {

        completeCheckin();

    } else {

        // Swipe wasn't long enough.
        resetSwipe();
    }
}


// Run finishSwipe when the finger is released.

handle.addEventListener("pointerup", finishSwipe);


// If the browser interrupts the swipe, reset it.

handle.addEventListener("pointercancel", () => {

    if (!dragging) return;

    dragging = false;

    resetSwipe();
});


// POINTS AMOUNT POP UP

function showPointsReward(reward) {
    // Show how many points the user earned
    pointsOverlay.textContent = "+" + reward;

    // Restart the animation
    pointsOverlay.classList.remove("show");
    void pointsOverlay.offsetWidth;
    pointsOverlay.classList.add("show");
}


// ==========================================
// 9. COMPLETE CHECK-IN
// ==========================================

function completeCheckin() {

    // Make sure the user hasn't already checked in.
    if (hasCheckedInToday() || checkingIn) return;

    checkingIn = true;

    const today = getToday();

    container.classList.add("checked-in");
    handle.classList.add("checked-in");


    // ------------------------------------------
    // UPDATE STREAK
    // ------------------------------------------

    // Did the user check in yesterday?

    if (lastCheckin === getYesterday()) {

        streak = streak + 1;

    } else {

        streak = 1;
    }

    streakCounter.textContent = streak;


    // ------------------------------------------
    // GIVE RANDOM POINTS
    // ------------------------------------------

    // Generate a random reward between 1 and 6.

    const reward = Math.floor(Math.random() * 6) + 1;

    const oldPoints = points;

    const newPoints = points + reward;

    showPointsReward(reward);

    // Animate the points counter.

    animatePoints(oldPoints, newPoints);

    points = newPoints;


    // ------------------------------------------
    // SAVE DATA
    // ------------------------------------------

    lastCheckin = today;

    localStorage.setItem("streak", streak);
    localStorage.setItem("points", points);
    localStorage.setItem("lastCheckin", today);


    // ------------------------------------------
    // SHOW COMPLETED CHECK-IN
    // ------------------------------------------

    swipeText.textContent = "Du er tjekket ind";

    handle.disabled = true;

    container.classList.add("checked-in");

    moveButtonToEnd();

    checkingIn = false;
}


// ==========================================
// 10. MOVE BUTTON TO THE RIGHT
// ==========================================

function moveButtonToEnd() {

    const max = container.clientWidth - handle.offsetWidth - 10;

    currentX = max;

    handle.style.transition = "left 0.3s ease";

    handle.style.left = (max + 5) + "px";


    // Remove the animation after 300 milliseconds.

    setTimeout(() => {
        handle.style.transition = "";
    }, 300);
}


// ==========================================
// 11. ANIMATE POINTS
// ==========================================

function animatePoints(oldPoints, newPoints) {

    pointCounter.classList.remove("rolling");

    // Restart the CSS animation.
    void pointCounter.offsetWidth;

    pointCounter.classList.add("rolling");

    let count = 0;

    // Change the number every 70 milliseconds.

    const animation = setInterval(() => {

        // Show a random number between the old and new total.
        pointCounter.textContent =
            oldPoints + Math.floor(Math.random() * (newPoints - oldPoints + 1));

        count++;

        // Stop after 15 changes.

        if (count >= 15) {

            clearInterval(animation);

            // Show the actual points total.
            pointCounter.textContent = newPoints;

            pointCounter.classList.remove("rolling");
        }

    }, 70);
}


// ==========================================
// 12. RESET SWIPE
// ==========================================

function resetSwipe() {

    // Remove completed styling
    container.classList.remove("checked-in");
    handle.classList.remove("checked-in");

    // Reset rotation
    handle.style.transform = "rotate(0deg)";

    // Reset position
    currentX = 0;

    handle.style.transition = "left 0.3s ease";
    handle.style.left = "5px";

    setTimeout(() => {
        handle.style.transition = "";
    }, 300);
}



// ==================================================
// 13. DEVELOPER COMMANDS
// ==================================================

/* These functions are ONLY meant for testing.

 You can run them in the browser's developer console.
They let you test the check-in system without
 having to wait until the next calendar day.*/


// --------------------------------------------------
// DEV COMMAND 1: resetCheckin()
// --------------------------------------------------

/* Removes today's check-in date.
This unlocks the swipe button so you can test again.
It does NOT remove your points or streak.*/

function resetCheckin() {

    // Remove the saved check-in date.
    localStorage.removeItem("lastCheckin");

    // Update the JavaScript variable too.
    lastCheckin = null;

    // Reset swipe variables.
    currentX = 0;
    dragging = false;
    checkingIn = false;

    // Unlock the button.
    handle.disabled = false;

    // Return the button to the left.
    handle.style.left = "5px";

    // Restore the original text.
    swipeText.textContent = "Tjek ind";

    // Remove completed styling.
    container.classList.remove("checked-in");
    handle.classList.remove("checked-in");

    // Clear any status message.
    swipeText.textContent = "Tjek ind";

    console.log("DEV: Check-in unlocked!");
}


// --------------------------------------------------
// DEV COMMAND 2: testStreak()
// --------------------------------------------------

// Simulates that the user checked in yesterday.
//
// This is useful because your normal streak logic
// will then recognise yesterday's date and increase
// the streak by 1 when you swipe.
//
// It does NOT manually increase the streak.

function testStreak() {

    // Pretend the last check-in happened yesterday.
    lastCheckin = getYesterday();

    // Save the simulated date.
    localStorage.setItem("lastCheckin", lastCheckin);

    // Unlock the swipe button.
    handle.disabled = false;

    // Restore the original swipe text.
    swipeText.textContent = "Tjek ind";

    // Remove completed styling.
    container.classList.remove("checked-in");

    // Reset button position.
    currentX = 0;
    handle.style.left = "5px";

    // Clear any previous status message.
    swipeText.textContent = "Tjek ind";

    console.log("DEV: Yesterday's check-in simulated!");
    console.log("DEV: Swipe now to increase your streak by 1.");
}

// DEV COMMAND: Reset streak to 0
function resetStreak() {
    streak = 0;

    localStorage.setItem("streak", streak);

    streakCounter.textContent = streak;
}

// DEV COMMAND: Reset points to 0
function resetPoints() {
    points = 0;
    localStorage.setItem("points", points);
    pointCounter.textContent = points;
}



