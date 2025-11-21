// API Base URL
const API_BASE = "/api"

// Global variables
let currentAdmin = null
let businesses = []
let bookings = []
let addBusinessMap = null
let selectedBusinessLocation = null
const L = window.L

// Initialize dashboard
document.addEventListener("DOMContentLoaded", () => {
  checkAuth()
  setupEventListeners()
})

// Check authentication
async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    })

    if (response.ok) {
      currentAdmin = await response.json()
      if (currentAdmin.role !== "admin") {
        window.location.href = "/user-dashboard.html"
        return
      }
      loadAdminData()
    } else {
      window.location.href = "/"
    }
  } catch (error) {
    window.location.href = "/"
  }
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById("backToMapBtn").addEventListener("click", () => {
    window.location.href = "/"
  })

  document.getElementById("logoutBtn").addEventListener("click", logout)
  document.getElementById("addBusinessBtn").addEventListener("click", () => {
    document.getElementById("addBusinessModal").style.display = "block"
    setTimeout(initializeAddBusinessMap, 100)
  })
  document.getElementById("manageBusinessBtn").addEventListener("click", () => {
    document.getElementById("manageBusinessModal").style.display = "block"
    loadBusinessManagement()
  })

  // Modal controls
  setupModalControls()

  // Forms
  document.getElementById("addBusinessForm").addEventListener("submit", handleAddBusiness)

  document.getElementById("businessType").addEventListener("change", handleBusinessTypeChange)

  setupDayCheckboxHandlers()
}

function handleBusinessTypeChange() {
  const businessType = document.getElementById("businessType").value
  const pymeSection = document.getElementById("pymeScheduleSection")
  const empresaSection = document.getElementById("empresaSection")

  if (businessType === "pyme") {
    pymeSection.style.display = "block"
    empresaSection.style.display = "none"
  } else if (businessType === "empresa") {
    pymeSection.style.display = "none"
    empresaSection.style.display = "block"
  } else {
    pymeSection.style.display = "none"
    empresaSection.style.display = "none"
  }
}

function setupDayCheckboxHandlers() {
  const checkboxes = document.querySelectorAll(".day-checkbox")

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", function () {
      const day = this.dataset.day
      const timeInputs = document.querySelectorAll(`.time-input[data-day="${day}"]`)

      timeInputs.forEach((input) => {
        input.disabled = !this.checked
      })
    })
  })
}

// Setup modal controls
function setupModalControls() {
  const modals = document.querySelectorAll(".modal")

  modals.forEach((modal) => {
    const closeBtn = modal.querySelector(".close")
    closeBtn.addEventListener("click", () => {
      modal.style.display = "none"
      resetAddBusinessForm()
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.style.display = "none"
        resetAddBusinessForm()
      }
    })
  })
}

function resetAddBusinessForm() {
  document.getElementById("addBusinessForm").reset()
  document.getElementById("pymeScheduleSection").style.display = "none"
  document.getElementById("empresaSection").style.display = "none"
  selectedBusinessLocation = null

  // Reset all day checkboxes and time inputs
  const checkboxes = document.querySelectorAll(".day-checkbox")
  checkboxes.forEach((checkbox) => {
    checkbox.checked = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"].includes(checkbox.dataset.day)
    const day = checkbox.dataset.day
    const timeInputs = document.querySelectorAll(`.time-input[data-day="${day}"]`)
    timeInputs.forEach((input) => {
      input.disabled = !checkbox.checked
    })
  })
}

// Load admin data
async function loadAdminData() {
  document.getElementById("adminName").textContent = currentAdmin.name

  await Promise.all([loadBusinesses(), loadBookings()])

  displayAdminStats()
  displayRecentBookings()
}

// Load businesses
async function loadBusinesses() {
  try {
    const response = await fetch(`${API_BASE}/businesses`, {
      credentials: "include",
    })

    if (response.ok) {
      businesses = await response.json()
    }
  } catch (error) {
    console.error("Error loading businesses:", error)
  }
}

// Load bookings
async function loadBookings() {
  try {
    const response = await fetch(`${API_BASE}/bookings`, {
      credentials: "include",
    })

    if (response.ok) {
      bookings = await response.json()
    }
  } catch (error) {
    console.error("Error loading bookings:", error)
  }
}

// Display admin statistics
function displayAdminStats() {
  const adminStatsDiv = document.getElementById("adminStats")

  const totalBusinesses = businesses.length
  const pymeBusinesses = businesses.filter((b) => b.type === "bookable").length
  const empresaBusinesses = businesses.filter((b) => b.type === "info-only").length
  const totalBookings = bookings.length
  const confirmedBookings = bookings.filter((b) => b.status === "Confirmada").length

  adminStatsDiv.innerHTML = `
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-number">${totalBusinesses}</div>
                <div class="stat-label">Total Negocios</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${pymeBusinesses}</div>
                <div class="stat-label">PYMEs</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${empresaBusinesses}</div>
                <div class="stat-label">Empresas</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${totalBookings}</div>
                <div class="stat-label">Total Reservas</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${confirmedBookings}</div>
                <div class="stat-label">Confirmadas</div>
            </div>
        </div>
    `
}

// Display recent bookings
function displayRecentBookings() {
  const recentBookingsDiv = document.getElementById("recentBookings")

  if (bookings.length === 0) {
    recentBookingsDiv.innerHTML = '<p style="color: #6b7280;">No hay reservas recientes</p>'
    return
  }

  const recentBookings = bookings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5)

  recentBookingsDiv.innerHTML = recentBookings
    .map(
      (booking) => `
        <div class="booking-item">
            <div class="booking-header">
                <h5>${booking.business_name}</h5>
                <span class="booking-status status-${booking.status.toLowerCase()}">${booking.status}</span>
            </div>
            <div class="booking-info">
                <p><i class="fas fa-calendar"></i> ${new Date(booking.date).toLocaleDateString("es-CL")} a las ${booking.time}</p>
                <p><i class="fas fa-user"></i> ${booking.user_name}</p>
                <p><i class="fas fa-envelope"></i> ${booking.user_email}</p>
                ${booking.service ? `<p><i class="fas fa-cut"></i> ${booking.service}</p>` : ""}
            </div>
        </div>
    `,
    )
    .join("")
}

// Initialize add business map
function initializeAddBusinessMap() {
  if (addBusinessMap) {
    addBusinessMap.remove()
  }

  const defaultLat = -33.4489
  const defaultLng = -70.6693

  addBusinessMap = L.map("addBusinessMap").setView([defaultLat, defaultLng], 12)

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(addBusinessMap)

  let selectedMarker = null

  addBusinessMap.on("click", (e) => {
    if (selectedMarker) {
      addBusinessMap.removeLayer(selectedMarker)
    }

    selectedBusinessLocation = {
      lat: e.latlng.lat,
      lng: e.latlng.lng,
    }

    selectedMarker = L.marker([e.latlng.lat, e.latlng.lng])
      .addTo(addBusinessMap)
      .bindPopup("Ubicación seleccionada")
      .openPopup()
  })
}

async function handleAddBusiness(e) {
  e.preventDefault()

  if (!selectedBusinessLocation) {
    showToast("Por favor selecciona una ubicación en el mapa", "warning")
    return
  }

  const businessType = document.getElementById("businessType").value
  if (!businessType) {
    showToast("Por favor selecciona el tipo de negocio", "warning")
    return
  }

  const name = document.getElementById("businessName").value
  const category = document.getElementById("businessCategory").value
  const phone = document.getElementById("businessPhone").value
  const address = document.getElementById("businessAddress").value

  let schedules = null
  let services = null
  let bookingInterval = 30
  let type = "info-only"

  if (businessType === "pyme") {
    type = "bookable"
    services = document.getElementById("businessServices").value
    bookingInterval = Number.parseInt(document.getElementById("bookingInterval").value)

    // Collect schedule data
    schedules = []
    const daysOfWeek = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

    daysOfWeek.forEach((day) => {
      const checkbox = document.querySelector(`.day-checkbox[data-day="${day}"]`)
      const openTimeInput = document.querySelector(`.time-input[data-day="${day}"][data-type="open"]`)
      const closeTimeInput = document.querySelector(`.time-input[data-day="${day}"][data-type="close"]`)

      if (checkbox.checked && openTimeInput.value && closeTimeInput.value) {
        schedules.push({
          day_of_week: day,
          is_open: true,
          open_time: openTimeInput.value,
          close_time: closeTimeInput.value,
          booking_interval: bookingInterval,
        })
      }
    })
  }

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/businesses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        name,
        category,
        type,
        business_type: businessType,
        lat: selectedBusinessLocation.lat,
        lng: selectedBusinessLocation.lng,
        address,
        phone,
        services: services ? services.split(",").map((s) => s.trim()) : null,
        schedules: schedules,
        booking_interval: bookingInterval,
      }),
    })

    const data = await response.json()

    if (response.ok) {
      document.getElementById("addBusinessModal").style.display = "none"
      resetAddBusinessForm()
      showToast(`Negocio "${name}" agregado correctamente`, "success")

      await loadBusinesses()
      displayAdminStats()
    } else {
      showToast(data.message || "Error al agregar negocio", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Load business management
async function loadBusinessManagement() {
  const businessList = document.getElementById("businessManagementList")

  // Reload businesses to ensure we have the latest data
  await loadBusinesses()

  if (businesses.length === 0) {
    businessList.innerHTML = '<p style="color: #6b7280;">No hay negocios registrados</p>'
    return
  }

  // Load schedules for each bookable business
  const businessesWithSchedules = await Promise.all(
    businesses.map(async (business) => {
      if (business.type === "bookable") {
        try {
          const response = await fetch(`${API_BASE}/businesses/${business.id}/schedules`, {
            credentials: "include",
          })
          if (response.ok) {
            const schedules = await response.json()
            return { ...business, schedules }
          }
        } catch (error) {
          console.error(`Error loading schedules for business ${business.id}:`, error)
        }
      }
      return business
    })
  )

  businessList.innerHTML = businessesWithSchedules
    .map(
      (business) => `
        <div class="business-item">
            <div class="business-info">
                <h4>${business.name}</h4>
                <p><i class="fas fa-tag"></i> ${getCategoryName(business.category)} (${business.type === "bookable" ? "PYME" : "Empresa"})</p>
                <p><i class="fas fa-map-marker-alt"></i> ${business.address}</p>
                <p><i class="fas fa-phone"></i> ${business.phone}</p>
                ${business.services ? `<p><i class="fas fa-list"></i> ${(typeof business.services === 'string' ? JSON.parse(business.services) : business.services).join(", ")}</p>` : ""}
                ${business.schedules ? `
                  <div class="business-schedules">
                    <h5><i class="fas fa-clock"></i> Horarios de atención</h5>
                    <div class="schedule-list">
                      ${business.schedules
            .filter(schedule => schedule.is_open)
            .sort((a, b) => {
              const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
              return days.indexOf(a.day_of_week) - days.indexOf(b.day_of_week)
            })
            .map(schedule => `
                          <div class="schedule-item">
                            <span class="day">${schedule.day_of_week}:</span>
                            <span class="hours">${schedule.open_time} - ${schedule.close_time}</span>
                          </div>
                        `).join("")}
                    </div>
                  </div>
                ` : ""}
            </div>
            <div class="business-actions">
                <button onclick="deleteBusiness(${business.id})" class="btn btn-danger btn-small">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

// Delete business
async function deleteBusiness(businessId) {
  if (!confirm("¿Estás seguro de que quieres eliminar este negocio?")) {
    return
  }

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/businesses/${businessId}`, {
      method: "DELETE",
      credentials: "include",
    })

    if (response.ok) {
      showToast("Negocio eliminado correctamente", "success")
      await loadBusinesses()
      displayAdminStats()
      loadBusinessManagement()
    } else {
      const data = await response.json()
      showToast(data.message || "Error al eliminar negocio", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Logout
async function logout() {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
    })
  } catch (error) {
    console.error("Logout error:", error)
  } finally {
    window.location.href = "/"
  }
}

// Utility functions
function getCategoryName(category) {
  const names = {
    beauty: "Belleza",
    health: "Salud",
    automotive: "Automotriz",
    shopping: "Compras",
    food: "Comida",
  }
  return names[category] || category
}

function showLoading() {
  document.getElementById("loadingSpinner").style.display = "flex"
}

function hideLoading() {
  document.getElementById("loadingSpinner").style.display = "none"
}

function showToast(message, type = "success") {
  const toastContainer = document.getElementById("toastContainer")
  const toast = document.createElement("div")
  toast.className = `toast ${type}`
  toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas ${type === "success" ? "fa-check-circle" : type === "error" ? "fa-exclamation-circle" : "fa-info-circle"}"></i>
            <span>${message}</span>
        </div>
    `

  toastContainer.appendChild(toast)

  setTimeout(() => {
    toast.remove()
  }, 5000)
}
