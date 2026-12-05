const API = ["localhost", "127.0.0.1", ""].includes(location.hostname)
  ? "http://127.0.0.1:8000/api"
  : "https://dentalcare-api-jcem.onrender.com/api";
const $ = (id) => document.getElementById(id);
const statusLabels = {
  pending: "في الانتظار",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي"
};
let appointments = [];
let doctors = [];
let toastTimer;

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? {"Content-Type": "application/json"} : {}),
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    let message = `حدث خطأ (${response.status})`;
    try {
      const data = await response.json();
      message = Object.entries(data).map(([key, value]) =>
        `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
      ).join(" | ") || message;
    } catch (_) {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}
function formatDate(date) {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("ar-EG", {
    day: "numeric", month: "short", year: "numeric"
  });
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
}
async function loadDashboard() {
  const stats = await apiRequest("/dashboard/");
  $("totalCount").textContent = stats.total_appointments;
  $("todayCount").textContent = stats.today_appointments;
  $("pendingCount").textContent = stats.pending_appointments;
  $("doctorCount").textContent = stats.total_doctors;
}
async function loadDoctors() {
  doctors = await apiRequest("/doctors/");
  const select = $("doctorSelect");
  select.innerHTML = '<option value="">اختر الطبيب</option>' +
    doctors.map(d => `<option value="${d.id}">${escapeHtml(d.name)}${d.specialty ? " — " + escapeHtml(d.specialty) : ""}</option>`).join("");
}
async function loadAppointments() {
  $("appointmentsBody").innerHTML = '<tr><td colspan="6" class="empty">جاري تحميل الحجوزات...</td></tr>';
  try {
    appointments = await apiRequest("/appointments/");
    renderAppointments();
  } catch (error) {
    $("appointmentsBody").innerHTML = `<tr><td colspan="6" class="empty">تعذر تحميل البيانات. تأكد أن Django يعمل. ${escapeHtml(error.message)}</td></tr>`;
  }
}
function renderAppointments() {
  const query = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const filtered = appointments.filter(a => {
    const haystack = `${a.patient_name} ${a.doctor_name} ${a.patient_phone}`.toLowerCase();
    return haystack.includes(query) && (!status || a.status === status);
  });
  $("resultCount").textContent = `${filtered.length} حجز`;
  if (!filtered.length) {
    $("appointmentsBody").innerHTML = '<tr><td colspan="6" class="empty">لا توجد حجوزات مطابقة. يمكنك إضافة حجز جديد.</td></tr>';
    return;
  }
  $("appointmentsBody").innerHTML = filtered.map(a => `
    <tr>
      <td><div class="patient-cell"><span class="avatar">${escapeHtml((a.patient_name || "?").trim().charAt(0))}</span><span>${escapeHtml(a.patient_name)}<span class="subtext">رقم الحجز #${a.id}</span></span></div></td>
      <td>${escapeHtml(a.doctor_name || "—")}</td>
      <td>${formatDate(a.appointment_date)}<span class="subtext">${escapeHtml(a.appointment_time)}</span></td>
      <td>${escapeHtml(a.patient_phone)}</td>
      <td><span class="status ${escapeHtml(a.status)}">${statusLabels[a.status] || escapeHtml(a.status)}</span></td>
      <td><div class="actions"><button class="icon-btn" title="تعديل" data-edit="${a.id}">✎</button><button class="icon-btn" title="حذف" data-delete="${a.id}">⌫</button></div></td>
    </tr>`).join("");
}
async function refreshAll() {
  try {
    await Promise.all([loadDashboard(), loadDoctors()]);
    await loadAppointments();
  } catch (error) {
    showToast(`تعذر الاتصال بالـ API: ${error.message}`);
  }
}
function openModal(appointment = null) {
  $("appointmentForm").reset();
  $("formError").textContent = "";
  $("appointmentId").value = appointment?.id || "";
  $("modalTitle").textContent = appointment ? "تعديل الحجز" : "إضافة حجز جديد";
  $("saveBtn").textContent = appointment ? "حفظ التعديلات" : "حفظ الحجز";
  if (appointment) {
    $("patientName").value = appointment.patient_name;
    $("patientPhone").value = appointment.patient_phone;
    $("doctorSelect").value = appointment.doctor;
    $("appointmentDate").value = appointment.appointment_date;
    $("appointmentTime").value = appointment.appointment_time;
    $("appointmentReason").value = appointment.reason || "";
    $("appointmentStatus").value = appointment.status;
  } else {
    $("appointmentDate").value = new Date().toLocaleDateString("en-CA");
    $("appointmentTime").value = "10:00";
    $("appointmentStatus").value = "pending";
  }
  $("modalBackdrop").classList.add("open");
}
function closeModal() { $("modalBackdrop").classList.remove("open"); }

$("openModal").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);
$("cancelModal").addEventListener("click", closeModal);
$("modalBackdrop").addEventListener("click", e => { if (e.target === $("modalBackdrop")) closeModal(); });
$("searchInput").addEventListener("input", renderAppointments);
$("statusFilter").addEventListener("change", renderAppointments);
$("refreshBtn").addEventListener("click", refreshAll);

$("appointmentsBody").addEventListener("click", async e => {
  const editId = e.target.closest("[data-edit]")?.dataset.edit;
  const deleteId = e.target.closest("[data-delete]")?.dataset.delete;
  if (editId) {
    const appointment = appointments.find(a => String(a.id) === editId);
    if (appointment) openModal(appointment);
  }
  if (deleteId) {
    const appointment = appointments.find(a => String(a.id) === deleteId);
    if (!appointment || !confirm(`هل تريد حذف حجز ${appointment.patient_name}؟`)) return;
    try {
      await apiRequest(`/appointments/${deleteId}/`, {method: "DELETE"});
      showToast("تم حذف الحجز بنجاح");
      await refreshAll();
    } catch (error) { showToast(error.message); }
  }
});
$("appointmentForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("formError").textContent = "";
  const id = $("appointmentId").value;
  const payload = {
    patient_name: $("patientName").value.trim(),
    patient_phone: $("patientPhone").value.trim(),
    doctor: Number($("doctorSelect").value),
    appointment_date: $("appointmentDate").value,
    appointment_time: $("appointmentTime").value,
    reason: $("appointmentReason").value.trim(),
    status: $("appointmentStatus").value
  };
  if (!payload.doctor) {
    $("formError").textContent = "من فضلك اختر الطبيب.";
    return;
  }
  $("saveBtn").disabled = true;
  try {
    await apiRequest(id ? `/appointments/${id}/` : "/appointments/", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload)
    });
    closeModal();
    showToast(id ? "تم تعديل الحجز" : "تمت إضافة الحجز");
    await refreshAll();
  } catch (error) {
    $("formError").textContent = error.message;
  } finally {
    $("saveBtn").disabled = false;
  }
});

refreshAll();
