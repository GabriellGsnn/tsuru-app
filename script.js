// Get elements from the HTML
const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");

const totalHabitsEl = document.getElementById("totalHabits");
const completedTodayEl = document.getElementById("completedToday");
const overallProgressEl = document.getElementById("overallProgress");

const menuLinks = document.querySelectorAll(".menu-link");
const pages = document.querySelectorAll(".page");

// Store all habits in memory
let habits = [];

// Labels for the weekly tracker
const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

// Show only the selected page
function showPage(pageName) {
  pages.forEach((page) => {
    page.classList.remove("active-page");
  });

  menuLinks.forEach((link) => {
    link.classList.remove("active-link");
  });

  const selectedPage = document.getElementById(`${pageName}Page`);

  if (selectedPage) {
    selectedPage.classList.add("active-page");
  }

  menuLinks.forEach((link) => {
    if (link.getAttribute("data-page") === pageName) {
      link.classList.add("active-link");
    }
  });
}

// Save habits to localStorage
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Load habits from localStorage
function loadHabits() {
  const savedHabits = localStorage.getItem("habits");

  if (savedHabits) {
    habits = JSON.parse(savedHabits);

    // Convert old habit format to the new weekly format if needed
    habits = habits.map((habit) => {
      if (!habit.days) {
        return {
          name: habit.name,
          days: [false, false, false, false, false, false, false]
        };
      }

      return habit;
    });
  }

  renderHabits();
}

// Calculate the percentage of completed days for one habit
function calculateProgress(days) {
  const completedDays = days.filter((day) => day).length;
  return Math.round((completedDays / 7) * 100);
}

// Calculate the current streak from today backwards
function calculateStreak(days) {
  const todayRaw = new Date().getDay(); // Sunday = 0
  const todayIndex = todayRaw === 0 ? 6 : todayRaw - 1; // Monday-first index

  let streak = 0;

  for (let i = todayIndex; i >= 0; i--) {
    if (days[i]) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// Update the dashboard summary cards
function updateSummary() {
  const totalHabits = habits.length;

  const todayRaw = new Date().getDay(); // Sunday = 0
  const todayIndex = todayRaw === 0 ? 6 : todayRaw - 1;

  let completedToday = 0;
  let totalCompletedDays = 0;

  habits.forEach((habit) => {
    if (habit.days[todayIndex]) {
      completedToday++;
    }

    totalCompletedDays += habit.days.filter((day) => day).length;
  });

  const totalPossibleDays = totalHabits * 7;

  const overallProgress =
    totalPossibleDays === 0
      ? 0
      : Math.round((totalCompletedDays / totalPossibleDays) * 100);

  totalHabitsEl.textContent = totalHabits;
  completedTodayEl.textContent = completedToday;
  overallProgressEl.textContent = `${overallProgress}%`;
}

// Create and display all habits on the screen
function renderHabits() {
  habitList.innerHTML = "";

  const todayRaw = new Date().getDay(); // Sunday = 0
  const todayIndex = todayRaw === 0 ? 6 : todayRaw - 1;

  habits.forEach((habit, habitIndex) => {
    const progress = calculateProgress(habit.days);
    const streak = calculateStreak(habit.days);

    const habitItem = document.createElement("div");
    habitItem.classList.add("habit-item");

    const daysHeaderHtml = weekDays
      .map((day) => `<span class="day-label">${day}</span>`)
      .join("");

    const dotsHtml = habit.days
      .map((day, dayIndex) => {
        return `
          <button
            class="day-dot ${day ? "active" : ""} ${dayIndex === todayIndex ? "today" : ""}"
            data-habit-index="${habitIndex}"
            data-day-index="${dayIndex}">
          </button>
        `;
      })
      .join("");

    habitItem.innerHTML = `
      <div class="habit-main">
        <div class="habit-info">
          <div class="habit-meta">
            <span class="habit-name">${habit.name}</span>
            <span class="habit-streak">
              🔥 ${streak} ${streak === 1 ? "day" : "days"} streak
            </span>
          </div>
          <span class="habit-progress">${progress}%</span>
        </div>

        <div class="week-labels">
          ${daysHeaderHtml}
        </div>

        <div class="days-row">
          ${dotsHtml}
        </div>
      </div>

      <button class="delete-btn">X</button>
    `;

    const deleteBtn = habitItem.querySelector(".delete-btn");
    const dayDots = habitItem.querySelectorAll(".day-dot");

    deleteBtn.addEventListener("click", function () {
      habits.splice(habitIndex, 1);
      saveHabits();
      renderHabits();
    });

    dayDots.forEach((dot) => {
      dot.addEventListener("click", function () {
        const currentHabitIndex = Number(dot.getAttribute("data-habit-index"));
        const currentDayIndex = Number(dot.getAttribute("data-day-index"));

        habits[currentHabitIndex].days[currentDayIndex] =
          !habits[currentHabitIndex].days[currentDayIndex];

        saveHabits();
        renderHabits();
      });
    });

    habitList.appendChild(habitItem);
  });

  updateSummary();
}

// Add a new habit
function addHabit() {
  const habitName = habitInput.value.trim();

  if (habitName === "") {
    alert("Please type a habit.");
    return;
  }

  const newHabit = {
    name: habitName,
    days: [false, false, false, false, false, false, false]
  };

  habits.push(newHabit);
  saveHabits();
  renderHabits();

  habitInput.value = "";
}

// Sidebar navigation
menuLinks.forEach((link) => {
  link.addEventListener("click", function (event) {
    event.preventDefault();
    const pageName = link.getAttribute("data-page");
    showPage(pageName);
  });
});

// Add habit when the button is clicked
addHabitBtn.addEventListener("click", addHabit);

// Add habit when Enter is pressed inside the input
habitInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    addHabit();
  }
});

// Start the app
loadHabits();
showPage("dashboard");