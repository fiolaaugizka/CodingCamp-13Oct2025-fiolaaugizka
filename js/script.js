// === ELEMENTS ===
const input = document.getElementById("todo-input");
const dateInput = document.getElementById("todo-date");
const timeInput = document.getElementById("todo-time");
const priorityInput = document.getElementById("todo-priority");
const addBtn = document.getElementById("add-btn");
const todoList = document.getElementById("todo-list");
const deleteAllBtn = document.getElementById("delete-all-btn");
const filterSelect = document.getElementById("filter-select");
const progressBar = document.getElementById("progress-bar");

// === DATA STORAGE ===
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// === HELPERS ===
const saveTasks = () => localStorage.setItem("tasks", JSON.stringify(tasks));

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// === PROGRESS BAR ===
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === "done").length;
  const percent = total ? (done / total) * 100 : 0;
  progressBar.style.width = `${percent}%`;
}

// === RENDER TABLE ===
function renderTasks(filter = "all") {
  todoList.innerHTML = "";
  let filtered = tasks;

  if (filter === "pending") filtered = tasks.filter(t => t.status === "pending");
  else if (filter === "done") filtered = tasks.filter(t => t.status === "done");
  else if (filter === "high") filtered = tasks.filter(t => t.priority === "High");

  if (filtered.length === 0) {
    todoList.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-gray-400">No task found</td></tr>`;
    updateProgress();
    return;
  }

  filtered.forEach((task, index) => {
    const row = document.createElement("tr");
    row.classList.add("border-b", "border-gray-700", "hover:bg-gray-800/40");

    row.innerHTML = `
      <td class="py-2">${task.text}</td>
      <td class="py-2">${task.date || "-"}</td>
      <td class="py-2">${task.time || "-"}</td>
      <td class="py-2">
        <span class="${
          task.priority === "High"
            ? "text-red-400"
            : task.priority === "Medium"
            ? "text-yellow-400"
            : "text-green-400"
        }">${task.priority}</span>
      </td>
      <td class="py-2">
        <select onchange="editStatus(${index}, this.value)" 
          class="bg-transparent border border-gray-500 rounded px-2 py-1 text-sm">
          <option value="pending" ${task.status === "pending" ? "selected" : ""}>Pending</option>
          <option value="done" ${task.status === "done" ? "selected" : ""}>Done</option>
        </select>
      </td>
      <td class="py-2 flex gap-3 justify-center">
        <button onclick="editTask(${index})" class="text-blue-400 hover:text-blue-300">✎</button>
        <button onclick="deleteTask(${index})" class="text-red-400 hover:text-red-300">✖</button>
      </td>
    `;
    todoList.appendChild(row);
  });

  updateProgress();
}

// === ADD TASK ===
function addTask() {
  const text = input.value.trim();
  if (!text) return alert("Please enter a task!");

  const task = {
    text,
    date: dateInput.value,
    time: timeInput.value,
    priority: priorityInput.value,
    status: "pending",
    alerted: false,
  };

  tasks.push(task);
  saveTasks();
  renderTasks(filterSelect.value);
  input.value = "";
  dateInput.value = "";
  timeInput.value = "";
}

// === EDIT TASK (Full Edit) ===
function editTask(index) {
  const task = tasks[index];

  const newText = prompt("Edit task name:", task.text);
  if (newText === null || newText.trim() === "") return;

  const newDate = prompt("Edit date (YYYY-MM-DD):", task.date || "");
  if (newDate === null) return;

  const newTime = prompt("Edit time (HH:MM):", task.time || "");
  if (newTime === null) return;

  const newPriority = prompt(
    "Edit priority (Low / Medium / High):",
    task.priority
  );
  if (newPriority === null) return;

  const newStatus = prompt(
    "Edit status (pending / done):",
    task.status
  );
  if (newStatus === null) return;

  // Validasi sederhana
  const validPriorities = ["Low", "Medium", "High"];
  const validStatus = ["pending", "done"];

  task.text = newText.trim();
  task.date = newDate.trim();
  task.time = newTime.trim();
  task.priority = validPriorities.includes(capitalize(newPriority.trim()))
    ? capitalize(newPriority.trim())
    : "Low";
  task.status = validStatus.includes(newStatus.trim().toLowerCase())
    ? newStatus.trim().toLowerCase()
    : "pending";

  saveTasks();
  renderTasks(filterSelect.value);
}

// === STATUS CHANGE ===
function editStatus(index, newStatus) {
  tasks[index].status = newStatus;
  saveTasks();
  renderTasks(filterSelect.value);
}

// === DELETE ONE ===
function deleteTask(index) {
  if (confirm("Delete this task?")) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks(filterSelect.value);
  }
}

// === DELETE ALL ===
function deleteAll() {
  if (confirm("Are you sure you want to delete all tasks?")) {
    tasks = [];
    saveTasks();
    renderTasks();
  }
}

// === ALARM CHECK ===
function checkAlarms() {
  const now = new Date();
  const currentDate = now.toISOString().split("T")[0];
  const currentTime = now.toTimeString().slice(0, 5);

  tasks.forEach(task => {
    if (
      task.date === currentDate &&
      task.time === currentTime &&
      task.status !== "done" &&
      !task.alerted
    ) {
      showNotification(task.text);
      task.alerted = true;
      saveTasks();
    }
  });
}

// === NOTIFICATION ===
function showNotification(taskName) {
  if (Notification.permission === "granted") {
    new Notification("⏰ Reminder!", {
      body: `Time for your task: "${taskName}"`,
      icon: "https://cdn-icons-png.flaticon.com/512/5977/5977590.png",
    });
  }
}

// === REQUEST NOTIFICATION PERMISSION ===
if (Notification.permission !== "granted") {
  Notification.requestPermission();
}

// === EVENT LISTENERS ===
addBtn.addEventListener("click", addTask);
deleteAllBtn.addEventListener("click", deleteAll);
filterSelect.addEventListener("change", () => renderTasks(filterSelect.value));
window.addEventListener("load", () => renderTasks());

// === AUTO CHECK ALARMS EVERY 30s ===
setInterval(checkAlarms, 30000);