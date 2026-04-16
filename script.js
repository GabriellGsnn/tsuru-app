const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");

const totalHabitsEl = document.getElementById("totalHabits");
const completedTodayEl = document.getElementById("completedToday");
const overallProgressEl = document.getElementById("overallProgress");

let habits = [];

const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

// Save habits in browser
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Load habits from browser
function loadHabits() {
  const savedHabits = localStorage.getItem("habits");

  if (savedHabits) {
    habits = JSON.parse(savedHabits);

    // Convert old habit format to new format if needed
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

// Calculate progress for one habit
function calculateProgress(days) {
  const completedDays = days.filter((day) => day).length;
  return Math.round((completedDays / 7) * 100);
}

// Update top summary cards
function updateSummary() {
  const totalHabits = habits.length;

  const todayRaw = new Date().getDay(); // 0 = Sunday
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

// Render habits on screen
function renderHabits() {
  habitList.innerHTML = "";

  const todayRaw = new Date().getDay();
  const todayIndex = todayRaw === 0 ? 6 : todayRaw - 1;

  habits.forEach((habit, habitIndex) => {
    const progress = calculateProgress(habit.days);

    const newHabitItem = document.createElement("div");
    newHabitItem.classList.add("habit-item");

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

    newHabitItem.innerHTML = `
      <div class="habit-main">
        <div class="habit-info">
          <span class="habit-name">${habit.name}</span>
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

    const deleteBtn = newHabitItem.querySelector(".delete-btn");
    const dayDots = newHabitItem.querySelectorAll(".day-dot");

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

    habitList.appendChild(newHabitItem);
  });

  updateSummary();
}

// Add new habit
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

addHabitBtn.addEventListener("click", addHabit);

habitInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    addHabit();
  }
});

loadHabits();