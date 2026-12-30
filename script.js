
// =====================================
// REPMATES - DAILY WORKOUT FUNCTIONALITY
// =====================================

const startBtn = document.getElementById("startBtn");
const overlay = document.getElementById("workoutOverlay");
const closeBtn = document.getElementById("closeWorkout");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const timerDisplay = document.getElementById("timerDisplay");
const workoutStatus = document.getElementById("workoutStatus");

const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");

const TOTAL_SECONDS = 10 * 60;
const STORAGE_KEY = "repmates_daily_workout";

let remainingSeconds = TOTAL_SECONDS;
let timerInterval = null;
let isRunning = false;
let isCompleted = false;

// Today's date
function getToday() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

// Save workout data
function saveWorkout() {
    const workoutData = {
        date: getToday(),
        remainingSeconds: remainingSeconds,
        completed: isCompleted
    };

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workoutData)
    );
}

// Update dashboard progress
function updateProgress() {

    const completedSeconds = TOTAL_SECONDS - remainingSeconds;

    const minutes = Math.floor(completedSeconds / 60);

    const percentage = (completedSeconds / TOTAL_SECONDS) * 100;

    progressText.textContent = `${minutes} / 10 min`;

    progressBar.style.width = `${percentage}%`;

    if (isCompleted) {
        progressText.textContent = "10 / 10 min";
        progressBar.style.width = "100%";
        startBtn.textContent = "Mission completed ✓";
    } else {
        startBtn.textContent = "Start today's mission →";
    }
}

// Update timer display
function updateTimerDisplay() {

    const minutes = Math.floor(remainingSeconds / 60);

    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// Open workout popup
startBtn.addEventListener("click", () => {

    if (isCompleted) {
        workoutStatus.textContent = "Amazing! You completed today's mission 💚";
    }

    overlay.classList.add("show");
    updateTimerDisplay();

});

// Start or pause workout
pauseBtn.addEventListener("click", () => {

    if (isCompleted) return;

    if (isRunning) {

        clearInterval(timerInterval);
        timerInterval = null;

        isRunning = false;

        pauseBtn.textContent = "Resume workout";
        workoutStatus.textContent = "Taking a little break? That's okay.";

        saveWorkout();

    } else {

        isRunning = true;

        pauseBtn.textContent = "Pause workout";
        workoutStatus.textContent = "You're doing great! Keep moving.";

        timerInterval = setInterval(() => {

            remainingSeconds--;

            updateTimerDisplay();
            updateProgress();
            saveWorkout();

            if (remainingSeconds <= 0) {

                clearInterval(timerInterval);
                timerInterval = null;

                isRunning = false;
                isCompleted = true;

                pauseBtn.textContent = "Mission completed ✓";
                pauseBtn.disabled = true;

                workoutStatus.textContent =
                    "Wonderful! You showed up for yourself today! 💚";

                updateProgress();
                saveWorkout();

            }

        }, 1000);

    }

});

// Close popup without stopping the workout
closeBtn.addEventListener("click", () => {
    overlay.classList.remove("show");
});

// Reset workout
resetBtn.addEventListener("click", () => {

    clearInterval(timerInterval);
    timerInterval = null;

    isRunning = false;
    isCompleted = false;

    remainingSeconds = TOTAL_SECONDS;

    pauseBtn.disabled = false;
    pauseBtn.textContent = "Start workout";

    workoutStatus.textContent = "Ready when you are!";

    updateTimerDisplay();
    updateProgress();
    saveWorkout();

});

// Load saved workout
function loadWorkout() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {

        try {

            const workoutData = JSON.parse(savedData);

            if (workoutData.date === getToday()) {

                remainingSeconds = Math.max(
                    0,
                    Math.min(
                        TOTAL_SECONDS,
                        Number(workoutData.remainingSeconds)
                    )
                );

                isCompleted = workoutData.completed === true ||
                    remainingSeconds === 0;

            }

        } catch (error) {

            localStorage.removeItem(STORAGE_KEY);

        }

    }

    if (isCompleted) {

        remainingSeconds = 0;
        pauseBtn.disabled = true;
        pauseBtn.textContent = "Mission completed ✓";
        workoutStatus.textContent =
            "Amazing! Today's mission is complete! 💚";

    } else if (remainingSeconds < TOTAL_SECONDS) {

        pauseBtn.textContent = "Resume workout";
        workoutStatus.textContent = "Your previous progress is saved.";

    }

    updateTimerDisplay();
    updateProgress();

}

// Initialize application
loadWorkout();

// FRIEND CHEER FEATURE

const cheerButtons = document.querySelectorAll(".cheer-btn");

const savedCheers = JSON.parse(
    localStorage.getItem("repmates_friend_cheers") || "{}"
);

// Create notification message
const toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
document.body.appendChild(toast);

let toastTimeout;

// Restore previously saved cheers
cheerButtons.forEach((button) => {
    const friendName = button.dataset.name;

    if (savedCheers[friendName]) {
        button.textContent = "Cheered ✓";
        button.classList.add("sent");
    }

    // Handle cheer button click
    button.addEventListener("click", () => {

        if (savedCheers[friendName]) {
            return;
        }

        savedCheers[friendName] = true;

        localStorage.setItem(
            "repmates_friend_cheers",
            JSON.stringify(savedCheers)
        );

        button.textContent = "Cheered ✓";
        button.classList.add("sent");

        toast.textContent = `You sent ${friendName} some love! 💚`;
        toast.classList.add("show");

        clearTimeout(toastTimeout);

        toastTimeout = setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);

    });
});

// GROUP CHALLENGE FEATURE

const joinChallengeBtn = document.getElementById("joinChallengeBtn");
const challengeProgressText = document.getElementById("challengeProgressText");
const challengeProgressBar = document.getElementById("challengeProgressBar");
const challengeMessage = document.getElementById("challengeMessage");

const CHALLENGE_KEY = "repmates_7day_challenge";

let challengeData = JSON.parse(
    localStorage.getItem(CHALLENGE_KEY) ||
    '{"joined":false,"completedDates":[]}'
);

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveChallenge() {
    localStorage.setItem(
        CHALLENGE_KEY,
        JSON.stringify(challengeData)
    );
}

function updateChallengeDisplay() {

    const completedDays = challengeData.completedDates.length;
    const todayCompleted = challengeData.completedDates.includes(getTodayDate());

    challengeProgressText.textContent = `${completedDays} / 7 days`;

    challengeProgressBar.style.width =
        `${(completedDays / 7) * 100}%`;

    if (!challengeData.joined) {
        joinChallengeBtn.textContent = "Join challenge →";
        challengeMessage.textContent =
            "Every small effort counts. 💚";
        return;
    }

    if (completedDays >= 7) {
        joinChallengeBtn.textContent = "Challenge completed ✓";
        joinChallengeBtn.disabled = true;
        challengeMessage.textContent =
            "Amazing! You completed all 7 days! 🎉";
        return;
    }

    joinChallengeBtn.disabled = false;

    if (todayCompleted) {
        joinChallengeBtn.textContent = "Today's goal completed ✓";
        joinChallengeBtn.disabled = true;
        challengeMessage.textContent =
            "Well done! Come back tomorrow. 💚";
    } else {
        joinChallengeBtn.textContent =
            "Mark today's movement complete";
        challengeMessage.textContent =
            "You're in! Complete at least 10 minutes of movement today.";
    }
}

if (joinChallengeBtn) {

    updateChallengeDisplay();

    joinChallengeBtn.addEventListener("click", () => {

        if (!challengeData.joined) {

            challengeData.joined = true;
            saveChallenge();

            updateChallengeDisplay();
            return;
        }

        const today = getTodayDate();

        if (!challengeData.completedDates.includes(today)) {

            challengeData.completedDates.push(today);

            saveChallenge();
            updateChallengeDisplay();

        }

    });

}

// BOTTOM NAVIGATION

const navItems = document.querySelectorAll(".nav-item");

const pageSections = {
    home: "homePage",
    friends: "friendsPage",
    challenges: "challengesPage",
    progress: "progressPage"
};

navItems.forEach((item) => {

    item.addEventListener("click", () => {

        const pageName = item.dataset.page;
        const sectionId = pageSections[pageName];

        const targetSection = document.getElementById(sectionId);

        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        navItems.forEach((nav) => {
            nav.classList.remove("selected");
        });

        item.classList.add("selected");

    });

});

// =====================================
// MY PROGRESS DASHBOARD
// =====================================

function updateMyProgress() {

    // 1. GET TODAY'S WORKOUT PROGRESS

    let workoutMinutes = 0;

    const savedWorkout = localStorage.getItem(
        "repmates_daily_workout"
    );

    if (savedWorkout) {
        try {
            const workoutData = JSON.parse(savedWorkout);

            if (workoutData.date === getToday()) {

                const remaining = Math.max(
                    0,
                    Math.min(TOTAL_SECONDS, Number(workoutData.remainingSeconds))
                );

                workoutMinutes = workoutData.completed || remaining === 0
                    ? 10
                    : Math.floor((TOTAL_SECONDS - remaining) / 60);
            }

        } catch (error) {
            console.log("Could not read workout progress.");
        }
    }

    // 2. GET CHALLENGE PROGRESS

    const completedDays = challengeData.completedDates.length;

    // 3. GET FRIEND CHEERS

    const cheersCount = Object.values(savedCheers)
        .filter(value => value === true).length;

    // 4. UPDATE PROGRESS DASHBOARD

    document.getElementById("myWorkoutStat").textContent =
        `${workoutMinutes} / 10 min`;

    document.getElementById("myChallengeStat").textContent =
        `${completedDays} / 7 days`;

    document.getElementById("myCheersStat").textContent =
        `${cheersCount} friends`;

    // 5. UPDATE MOTIVATIONAL MESSAGE

    const message = document.getElementById("progressMessage");

    if (completedDays >= 7) {
        message.textContent =
            "Amazing! You completed your 7-Day Challenge! 🎉";

    } else if (workoutMinutes >= 10) {
        message.textContent =
            "You completed today's workout. Be proud of yourself! 💚";

    } else if (workoutMinutes > 0) {
        message.textContent =
            "You're making progress. Keep moving at your own pace! 🌱";

    } else if (cheersCount > 0) {
        message.textContent =
            "You're spreading positivity. Keep supporting your friends! 💚";

    } else {
        message.textContent =
            "Every little effort counts. Start with one small step! 🌱";
    }
}

// Update the dashboard immediately and keep it in sync
updateMyProgress();

setInterval(updateMyProgress, 1000);