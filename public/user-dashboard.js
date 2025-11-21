// API Base URL
const API_BASE = "/api"

// Global variables
let currentUser = null
let userBookings = []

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
      currentUser = await response.json()
      if (currentUser.role === "admin") {
        window.location.href = "/admin-dashboard.html"
        return
      }
      loadUserData()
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
}

// Load user data
async function loadUserData() {
  document.getElementById("userName").textContent = currentUser.name

  // Load user profile
  loadUserProfile()

  // Load user bookings
  await loadUserBookings()
}

// Load user profile
function loadUserProfile() {
  const userProfileDiv = document.getElementById("userProfile")

  userProfileDiv.innerHTML = `
        <div class="profile-info">
            <div class="profile-item">
                <strong>Nombre:</strong> ${currentUser.name}
            </div>
            <div class="profile-item">
                <strong>Email:</strong> ${currentUser.email}
            </div>
            <div class="profile-item">
                <strong>Teléfono:</strong> ${currentUser.phone || "No especificado"}
            </div>
            <div class="profile-item">
                <strong>Miembro desde:</strong> ${new Date(currentUser.created_at).toLocaleDateString("es-CL")}
            </div>
        </div>
    `
}

// Load user bookings
async function loadUserBookings() {
  try {
    const response = await fetch(`${API_BASE}/bookings/my-bookings`, {
      credentials: "include",
    })

    if (response.ok) {
      userBookings = await response.json()
      displayUserBookings()
    }
  } catch (error) {
    console.error("Error loading bookings:", error)
  }
}

// Display user bookings
function displayUserBookings() {
  const userBookingsDiv = document.getElementById("userBookings")

  if (userBookings.length === 0) {
    userBookingsDiv.innerHTML = `
            <div class="no-bookings">
                <i class="fas fa-calendar-times" style="font-size: 3rem; color: #9ca3af; margin-bottom: 1rem;"></i>
                <p>No tienes reservas activas</p>
                <button onclick="window.location.href='/'" class="btn btn-primary">
                    Explorar Servicios
                </button>
            </div>
        `
    return
  }

  userBookingsDiv.innerHTML = userBookings
    .map(
      (booking) => `
        <div class="booking-card">
            <div class="booking-header">
                <h4>${booking.business_name}</h4>
                <span class="booking-status status-${booking.status.toLowerCase()}">${booking.status}</span>
            </div>
            <div class="booking-details">
                <div class="booking-detail">
                    <i class="fas fa-calendar"></i>
                    <span>${new Date(booking.date).toLocaleDateString("es-CL")} a las ${booking.time}</span>
                </div>
                <div class="booking-detail">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${booking.business_address}</span>
                </div>
                ${
                  booking.service
                    ? `
                    <div class="booking-detail">
                        <i class="fas fa-cut"></i>
                        <span>${booking.service}</span>
                    </div>
                `
                    : ""
                }
                ${
                  booking.notes
                    ? `
                    <div class="booking-detail">
                        <i class="fas fa-sticky-note"></i>
                        <span>${booking.notes}</span>
                    </div>
                `
                    : ""
                }
                <div class="booking-detail">
                    <i class="fas fa-clock"></i>
                    <span>Reservado el ${new Date(booking.created_at).toLocaleDateString("es-CL")}</span>
                </div>
            </div>
            <div class="booking-actions">
                ${
                  booking.status === "Confirmada"
                    ? `
                    <button onclick="cancelBooking(${booking.id})" class="btn btn-danger btn-small">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                `
                    : ""
                }
                <button onclick="showDirections('${booking.business_address}')" class="btn btn-info btn-small">
                    <i class="fas fa-directions"></i> Cómo llegar
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

// Cancel booking
async function cancelBooking(bookingId) {
  if (!confirm("¿Estás seguro de que quieres cancelar esta reserva?")) {
    return
  }

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/bookings/${bookingId}/cancel`, {
      method: "PUT",
      credentials: "include",
    })

    if (response.ok) {
      showToast("Reserva cancelada correctamente", "success")
      await loadUserBookings()
    } else {
      const data = await response.json()
      showToast(data.message || "Error al cancelar reserva", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Show directions
function showDirections(address) {
  const url = `https://www.google.com/maps/search/${encodeURIComponent(address)}`
  window.open(url, "_blank")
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
