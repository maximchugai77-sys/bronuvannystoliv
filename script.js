// Поточний обраний столик
let selectedTableId = null;

// Дані про столики
const tableData = {
  1:  { name: "Столик №1",  zone: "Основний зал", seats: 4 },
  2:  { name: "Столик №2",  zone: "Основний зал", seats: 4 },
  3:  { name: "Столик №3",  zone: "Основний зал", seats: 2 },
  4:  { name: "Столик №4",  zone: "Основний зал", seats: 2 },
  5:  { name: "Столик №5",  zone: "Основний зал", seats: 4 },
  6:  { name: "Столик №6",  zone: "Основний зал", seats: 4 },
  7:  { name: "Столик №7",  zone: "Основний зал", seats: 6 },
  8:  { name: "Столик №8",  zone: "Основний зал", seats: 2 },
  9:  { name: "Столик №9",  zone: "Основний зал", seats: 4 },
  10: { name: "Столик №10", zone: "Основний зал", seats: 4 },
  11: { name: "Столик №11", zone: "Основний зал", seats: 2 },
  12: { name: "Столик №12", zone: "Основний зал", seats: 6 },
  13: { name: "Столик №13", zone: "VIP зона",      seats: 4 },
  14: { name: "Столик №14", zone: "VIP зона",      seats: 4 },
  15: { name: "Столик №15", zone: "VIP зона",      seats: 6 },
  16: { name: "Столик №16", zone: "VIP зона",      seats: 2 },
  17: { name: "Столик №17 (банкет)", zone: "VIP зона", seats: 10 }
};

// Масив бронювань (localStorage)
function getReservations() {
  try {
    return JSON.parse(localStorage.getItem("reservations") || "[]");
  } catch {
    return [];
  }
}

function saveReservations(list) {
  localStorage.setItem("reservations", JSON.stringify(list));
}

// ===== Перехід до карти =====
function goToMap() {
  const name   = document.getElementById("name").value.trim();
  const phone  = document.getElementById("phone").value.trim();
  const date   = document.getElementById("date").value;
  const time   = document.getElementById("time").value;
  const guests = document.getElementById("guests").value;

  if (!name || !phone || !date || !time || !guests) {
    showToast("Заповніть усі поля форми!", true);
    return;
  }

  document.getElementById("map-section").scrollIntoView({ behavior: "smooth" });
}

// ===== Вибір столика =====
function selectTable(group) {
  const rect   = group.querySelector(".table-rect");
  const status = rect.getAttribute("data-status");

  if (status === "taken") {
    showToast("Цей столик вже зайнятий.", true);
    return;
  }

  // Скинути попередній вибір
  if (selectedTableId !== null) {
    const prev = document.querySelector(`.table-group[data-id="${selectedTableId}"] .table-rect`);
    if (prev) prev.setAttribute("data-status", "free");
  }

  const id = parseInt(group.getAttribute("data-id"));
  selectedTableId = id;
  rect.setAttribute("data-status", "selected");

  // Оновити панель інформації
  const info = tableData[id];
  const guests = parseInt(document.getElementById("guests").value) || 1;

  document.getElementById("info-num").textContent   = info.name;
  document.getElementById("info-zone").textContent  = "Зона: " + info.zone;
  document.getElementById("info-seats").textContent = "Місць: " + info.seats;
  document.getElementById("table-info").classList.remove("hidden");

  if (guests > info.seats) {
    showToast(`⚠ У вас ${guests} гостей, але цей столик лише на ${info.seats} місць.`, true);
  }
}

// ===== Скасування вибору =====
function clearSelection() {
  if (selectedTableId !== null) {
    const prev = document.querySelector(`.table-group[data-id="${selectedTableId}"] .table-rect`);
    if (prev) prev.setAttribute("data-status", "free");
    selectedTableId = null;
  }
  document.getElementById("table-info").classList.add("hidden");
}

// ===== Підтвердження бронювання =====
function confirmBooking() {
  const name   = document.getElementById("name").value.trim();
  const phone  = document.getElementById("phone").value.trim();
  const date   = document.getElementById("date").value;
  const time   = document.getElementById("time").value;
  const guests = document.getElementById("guests").value;

  if (!name || !phone || !date || !time || !guests) {
    showToast("Поверніться і заповніть форму!", true);
    return;
  }

  if (selectedTableId === null) {
    showToast("Оберіть столик!", true);
    return;
  }

  const info = tableData[selectedTableId];

  if (parseInt(guests) > info.seats) {
    showToast(`Столик №${selectedTableId} має лише ${info.seats} місць, а у вас ${guests} гостей.`, true);
    return;
  }

  const reservation = {
    id:       Date.now(),
    tableId:  selectedTableId,
    table:    info.name,
    zone:     info.zone,
    seats:    info.seats,
    name,
    phone,
    date,
    time,
    guests
  };

  // Позначити столик як зайнятий
  const rect = document.querySelector(`.table-group[data-id="${selectedTableId}"] .table-rect`);
  if (rect) rect.setAttribute("data-status", "taken");

  selectedTableId = null;
  document.getElementById("table-info").classList.add("hidden");

  const list = getReservations();
  list.push(reservation);
  saveReservations(list);

  renderReservations();
  showToast("✓ Бронювання успішно створено!");

  document.getElementById("my-reservations").scrollIntoView({ behavior: "smooth" });
}

// ===== Відображення списку бронювань =====
function renderReservations() {
  const container = document.getElementById("reservations-list");
  const list = getReservations();

  if (list.length === 0) {
    container.innerHTML = '<p class="empty-msg">У вас ще немає бронювань.</p>';
    return;
  }

  container.innerHTML = "";

  list.forEach(r => {
    const card = document.createElement("div");
    card.className = "reservation-card";

    const dateStr = formatDate(r.date);

    card.innerHTML = `
      <div class="res-info">
        <strong>${r.table} — ${r.zone}</strong>
        <p>📅 ${dateStr} о ${r.time}</p>
        <p>👤 ${r.name} | 📞 ${r.phone}</p>
        <p>👥 Гостей: ${r.guests} (місць у столику: ${r.seats})</p>
      </div>
      <button class="btn-delete" onclick="deleteReservation(${r.id})">Скасувати</button>
    `;
    container.appendChild(card);
  });
}

// ===== Видалення бронювання =====
function deleteReservation(id) {
  let list = getReservations();
  const reservation = list.find(r => r.id === id);

  if (reservation) {
    // Звільнити столик на карті
    const rect = document.querySelector(`.table-group[data-id="${reservation.tableId}"] .table-rect`);
    if (rect && rect.getAttribute("data-status") === "taken") {
      rect.setAttribute("data-status", "free");
    }
  }

  list = list.filter(r => r.id !== id);
  saveReservations(list);
  renderReservations();
  showToast("Бронювання скасовано.");
}

// ===== Toast повідомлення =====
function showToast(msg, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden", "error");
  if (isError) toast.classList.add("error");

  setTimeout(() => toast.classList.add("hidden"), 3000);
}

// ===== Форматування дати =====
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  return `${d}.${m}.${y}`;
}

// ===== Встановити мінімальну дату (сьогодні) =====
function setMinDate() {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("date").setAttribute("min", today);
  document.getElementById("date").value = today;
}

// ===== Відновити стан зайнятих столиків із localStorage =====
function restoreTableStates() {
  const list = getReservations();
  list.forEach(r => {
    const rect = document.querySelector(`.table-group[data-id="${r.tableId}"] .table-rect`);
    if (rect && rect.getAttribute("data-status") !== "taken") {
      rect.setAttribute("data-status", "taken");
    }
  });
}

// ===== Ініціалізація =====
window.addEventListener("DOMContentLoaded", () => {
  setMinDate();
  restoreTableStates();
  renderReservations();
});