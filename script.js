// Variables globales
let map
let addBusinessMap
let userLocation = null
let currentUser = null
let businesses = []
let userBookings = []
let markers = []
let currentCategory = "all"
let selectedBusinessLocation = null
let loginType = "user" // Seguimiento del tipo de inicio de sesión agregado

// Import Leaflet library
const L = window.L

// Función para actualizar las distancias de los negocios
function updateBusinessDistances() {
  businesses.forEach((business) => {
    if (userLocation) {
      const distance = calculateDistance(userLocation, { lat: business.lat, lng: business.lng })
      business.distance = `${distance.toFixed(1)} km`
    } else {
      business.distance = null
    }
  })
}

// Function to calculate distance between two points
function calculateDistance(point1, point2) {
  const R = 6371 // Radius of the earth in km
  const dLat = deg2rad(point2.lat - point1.lat)
  const dLon = deg2rad(point2.lng - point1.lng)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(point1.lat)) * Math.cos(deg2rad(point2.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c // Distance in km
  return distance
}

// Función para convertir grados a radianes
function deg2rad(deg) {
  return deg * (Math.PI / 180)
}

// Sample business data (limited to 10 businesses)
const sampleBusinesses = [
  {
    id: 1,
    name: "Barbería El Corte Providencia",
    category: "beauty",
    type: "bookable",
    lat: -33.4489,
    lng: -70.6693,
    address: "Av. Providencia 1234, Providencia, Santiago, Chile",
    phone: "+56 9 1234 5678",
    rating: 4.5,
    distance: "0.5 km",
    services: ["Corte de cabello", "Barba", "Peinado", "Tratamiento capilar"],
    hours: "Lun-Sáb: 9:00-19:00",
    image: "/modern-barbershop.png",
  },
  {
    id: 2,
    name: "Centro de Estética Bella Las Condes",
    category: "beauty",
    type: "bookable",
    lat: -33.4378,
    lng: -70.6504,
    address: "Av. Las Condes 5678, Las Condes, Santiago, Chile",
    phone: "+56 9 8765 4321",
    rating: 4.8,
    distance: "1.2 km",
    services: ["Facial", "Manicure", "Pedicure", "Masajes", "Depilación"],
    hours: "Lun-Vie: 10:00-20:00, Sáb: 9:00-18:00",
    image: "/beauty-salon-spa-interior.png",
  },
  {
    id: 3,
    name: "Taller Mecánico Express Ñuñoa",
    category: "automotive",
    type: "bookable",
    lat: -33.4734,
    lng: -70.6412,
    address: "Av. Vicuña Mackenna 3456, Ñuñoa, Santiago, Chile",
    phone: "+56 9 5555 1234",
    rating: 4.3,
    distance: "2.1 km",
    services: ["Mantención", "Reparaciones", "Cambio de aceite", "Revisión técnica", "Alineación"],
    hours: "Lun-Vie: 8:00-18:00, Sáb: 8:00-13:00",
    image: "/automotive-repair-shop-garage.png",
  },
  {
    id: 4,
    name: "Consultorio Dental Sonrisa Perfecta",
    category: "health",
    type: "bookable",
    lat: -33.4567,
    lng: -70.6489,
    address: "Av. Apoquindo 4567, Las Condes, Santiago, Chile",
    phone: "+56 9 1111 2222",
    rating: 4.4,
    distance: "1.5 km",
    services: ["Limpieza dental", "Extracciones", "Tratamientos de conducto", "Ortodoncia"],
    hours: "Lun-Vie: 9:00-18:00",
    image: "/modern-dental-clinic.png",
  },
  {
    id: 5,
    name: "Café Paradiso",
    category: "food",
    type: "info-only",
    lat: -33.4412,
    lng: -70.6734,
    address: "Av. Providencia 2468, Providencia, Santiago, Chile",
    phone: "+56 2 3456 7890",
    rating: 4.6,
    distance: "0.3 km",
    hours: "Lun-Dom: 7:00-20:00",
    image: "/cozy-coffee-shop.png",
  },
  {
    id: 6,
    name: "Librería El Saber",
    category: "shopping",
    type: "info-only",
    lat: -33.4256,
    lng: -70.6044,
    address: "Av. Vitacura 1357, Vitacura, Santiago, Chile",
    phone: "+56 2 4567 8901",
    rating: 4.7,
    distance: "3.5 km",
    hours: "Lun-Sáb: 10:00-19:00",
    image: "/modern-bookstore.png",
  },
  {
    id: 7,
    name: "Gimnasio FitLife",
    category: "health",
    type: "bookable",
    lat: -33.4678,
    lng: -70.6234,
    address: "Av. Tobalaba 7890, Ñuñoa, Santiago, Chile",
    phone: "+56 9 3333 4444",
    rating: 4.5,
    distance: "2.8 km",
    services: ["Entrenamiento personal", "Clases grupales", "Spinning", "Yoga"],
    hours: "Lun-Vie: 6:00-22:00, Sáb-Dom: 8:00-20:00",
    image: "/modern-gym-interior.png",
  },
  {
    id: 8,
    name: "Peluquería Glamour",
    category: "beauty",
    type: "bookable",
    lat: -33.4789,
    lng: -70.6123,
    address: "Av. Irarrázaval 5678, Ñuñoa, Santiago, Chile",
    phone: "+56 9 5555 6666",
    rating: 4.6,
    distance: "3.2 km",
    services: ["Corte de cabello", "Tinte", "Mechas", "Peinado"],
    hours: "Mar-Sáb: 9:00-19:00",
    image: "/luxury-hair-salon.png",
  },
  {
    id: 9,
    name: "Veterinaria Patitas Felices",
    category: "health",
    type: "bookable",
    lat: -33.4890,
    lng: -70.6012,
    address: "Av. La Chascona 3456, La Reina, Santiago, Chile",
    phone: "+56 9 7777 8888",
    rating: 4.8,
    distance: "4.1 km",
    services: ["Consulta general", "Vacunación", "Cirugías", "Desparasitación"],
    hours: "Lun-Vie: 9:00-18:00, Sáb: 9:00-14:00",
    image: "/veterinary-clinic.png",
  },
  {
    id: 10,
    name: "Tienda de Bicicletas BikePro",
    category: "shopping",
    type: "info-only",
    lat: -33.4123,
    lng: -70.6789,
    address: "Av. Manuel Montt 1234, Providencia, Santiago, Chile",
    phone: "+56 2 9999 0000",
    rating: 4.4,
    distance: "1.0 km",
    hours: "Lun-Sáb: 10:00-19:00",
    image: "/bike-shop.png",
  },
]

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  initializeMap()
  setupEventListeners()
  loadBusinesses()

  // Check if user is logged in
  const savedUser = localStorage.getItem("currentUser")

  if (savedUser) {
    currentUser = JSON.parse(savedUser)
    updateUIForLoggedInUser()
  }

  // Load user bookings will be loaded from API when needed
})

// Initialize map
function initializeMap() {
  // Default location (Santiago, Chile)
  const defaultLat = -33.4489
  const defaultLng = -70.6693

  map = L.map("map").setView([defaultLat, defaultLng], 13)

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map)

  // Try to get user's location
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        map.setView([userLocation.lat, userLocation.lng], 15)
        addUserLocationMarker()
        updateBusinessDistances()
      },
      (error) => {
        console.log("Geolocation error:", error)
        showToast("No se pudo obtener tu ubicación. Mostrando ubicación por defecto.", "warning")
      },
    )
  }
}

// Add user location marker
function addUserLocationMarker() {
  if (userLocation) {
    const userIcon = L.divIcon({
      className: "user-location-marker",
      html: '<div style="background: #2563eb; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3);"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    })

    L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(map).bindPopup("Tu ubicación").openPopup()
  }
}

// Setup event listeners
function setupEventListeners() {
  // Modal controls
  setupModalControls()

  // Search functionality
  document.getElementById("searchInput").addEventListener("input", handleSearch)

  // Location button
  document.getElementById("locationBtn").addEventListener("click", requestLocation)

  // Category buttons
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"))
      this.classList.add("active")
      currentCategory = this.dataset.category
      filterBusinesses()
    })
  })

  // Center map button
  document.getElementById("centerMapBtn").addEventListener("click", centerMap)

  // Request service button
  document.getElementById("requestServiceBtn").addEventListener("click", () => {
    document.getElementById("requestServiceModal").style.display = "block"
  })

  // Login type tabs
  document.getElementById("userLoginTab").addEventListener("click", () => {
    loginType = "user"
    document.getElementById("userLoginTab").classList.add("active")
  })





  // Logout buttons
  document.getElementById("logoutBtn")?.addEventListener("click", logout)

  // Load user bookings on login
  if (currentUser) {
    loadUserBookings()
  }

  // Business category change
  document.getElementById("businessCategory")?.addEventListener("change", function () {
    const servicesGroup = document.getElementById("servicesGroup")
    const bookableCategories = ["beauty", "automotive", "health"]

    if (bookableCategories.includes(this.value)) {
      servicesGroup.style.display = "block"
    } else {
      servicesGroup.style.display = "none"
    }
  })

  // Forms
  document.getElementById("loginForm").addEventListener("submit", handleLogin)
  document.getElementById("registerForm").addEventListener("submit", handleRegister)
  document.getElementById("requestServiceForm").addEventListener("submit", handleRequestService)
  document.getElementById("addBusinessForm")?.addEventListener("submit", handleAddBusiness)
}

// Setup modal controls
function setupModalControls() {
  const modals = document.querySelectorAll(".modal")
  const loginBtn = document.getElementById("loginBtn")
  const registerBtn = document.getElementById("registerBtn")

  // Open modals
  loginBtn.addEventListener("click", () => {
    document.getElementById("loginModal").style.display = "block"
  })

  registerBtn.addEventListener("click", () => {
    document.getElementById("registerModal").style.display = "block"
  })

  // Close modals
  modals.forEach((modal) => {
    const closeBtn = modal.querySelector(".close")
    closeBtn.addEventListener("click", () => {
      modal.style.display = "none"
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.style.display = "none"
      }
    })
  })
}

// Handle search
function handleSearch(e) {
  const query = e.target.value.toLowerCase()
  const filteredBusinesses = businesses.filter(
    (business) =>
      business.name.toLowerCase().includes(query) ||
      business.services?.some((service) => service.toLowerCase().includes(query)),
  )
  displayBusinesses(filteredBusinesses)
}

// Request location
function requestLocation() {
  if (navigator.geolocation) {
    showLoading()
    navigator.geolocation.getCurrentPosition(
      (position) => {
        userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        map.setView([userLocation.lat, userLocation.lng], 15)
        addUserLocationMarker()
        updateBusinessDistances()
        hideLoading()
        showToast("Ubicación actualizada correctamente", "success")
      },
      (error) => {
        hideLoading()
        showToast("Error al obtener la ubicación", "error")
      },
    )
  } else {
    showToast("Tu navegador no soporta geolocalización", "error")
  }
}

// Filter businesses by category
function filterBusinesses() {
  let filteredBusinesses = businesses

  if (currentCategory !== "all") {
    filteredBusinesses = businesses.filter((business) => business.category === currentCategory)
  }

  displayBusinesses(filteredBusinesses)
}

// Load businesses
function loadBusinesses() {
  fetch("/api/businesses")
    .then((response) => response.json())
    .then((data) => {
      businesses = data
      displayBusinesses(businesses)
      addBusinessMarkers()
    })
    .catch((error) => {
      console.error("Error cargando negocios:", error)
      // Fallback to sample businesses if API fails
      businesses = sampleBusinesses
      displayBusinesses(businesses)
      addBusinessMarkers()
    })
}

// Display businesses in the results list
function displayBusinesses(businessList) {
  const resultsList = document.getElementById("resultsList")
  const resultsCount = document.getElementById("resultsCount")

  resultsCount.textContent = `${businessList.length} lugares encontrados`

  if (businessList.length === 0) {
    resultsList.innerHTML = `
            <div style="padding: 2rem; text-align: center; color: #6b7280;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No se encontraron resultados</p>
                <p style="font-size: 0.9rem;">Intenta con otros términos de búsqueda</p>
            </div>
        `
    return
  }

  resultsList.innerHTML = businessList
    .map(
      (business) => `
        <div class="result-card" onclick="showBusinessDetails(${business.id})">
            <div class="result-header">
                <h4 class="result-title">${business.name}</h4>
                <span class="result-category">${getCategoryName(business.category)}</span>
            </div>
            <div class="result-info">
                <span><i class="fas fa-map-marker-alt"></i> ${business.address}</span>
                <span><i class="fas fa-phone"></i> ${business.phone}</span>
                <span><i class="fas fa-clock"></i> ${business.hours}</span>
                <span><i class="fas fa-star"></i> ${business.rating} estrellas</span>
                ${business.distance ? `<span><i class="fas fa-route"></i> ${business.distance}</span>` : ""}
            </div>
            <div class="result-actions">
                ${business.type === "bookable"
          ? `<button class="btn btn-success btn-small" onclick="event.stopPropagation(); openBookingModal(${business.id})">
                        <i class="fas fa-calendar-plus"></i> Agendar
                    </button>`
          : `<button class="btn btn-info btn-small" onclick="event.stopPropagation(); showDirections(${business.id})">
                        <i class="fas fa-directions"></i> Cómo llegar
                    </button>`
        }
                <button class="btn btn-secondary btn-small" onclick="event.stopPropagation(); centerOnBusiness(${business.id})">
                    <i class="fas fa-map"></i> Ver en mapa
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

// Add business markers to map
function addBusinessMarkers() {
  // Clear existing markers
  markers.forEach((marker) => map.removeLayer(marker))
  markers = []

  businesses.forEach((business) => {
    const icon = L.divIcon({
      className: "business-marker",
      html: `<div style="background: ${getMarkerColor(business.category)}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;">
                <i class="${getCategoryIcon(business.category)}"></i>
            </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    })

    const marker = L.marker([business.lat, business.lng], { icon })
      .addTo(map)
      .bindPopup(`
                <div style="min-width: 200px;">
                    <h4>${business.name}</h4>
                    <p><i class="fas fa-map-marker-alt"></i> ${business.address}</p>
                    <p><i class="fas fa-star"></i> ${business.rating} estrellas</p>
                    <div style="margin-top: 10px;">
                        ${business.type === "bookable"
          ? `<button onclick="openBookingModal(${business.id})" class="btn btn-success btn-small">Agendar</button>`
          : `<button onclick="showDirections(${business.id})" class="btn btn-info btn-small">Cómo llegar</button>`
        }
                    </div>
                </div>
            `)

    markers.push(marker)
  })
}

// Get category name in Spanish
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

// Get category icon
function getCategoryIcon(category) {
  const icons = {
    beauty: "fas fa-cut",
    health: "fas fa-heartbeat",
    automotive: "fas fa-car",
    shopping: "fas fa-shopping-cart",
    food: "fas fa-utensils",
  }
  return icons[category] || "fas fa-store"
}

// Get marker color
function getMarkerColor(category) {
  const colors = {
    beauty: "#ec4899",
    health: "#ef4444",
    automotive: "#f59e0b",
    shopping: "#10b981",
    food: "#8b5cf6",
  }
  return colors[category] || "#6b7280"
}

// Show business details
async function showBusinessDetails(businessId) {
  const business = businesses.find((b) => b.id === businessId)
  if (!business) return

  const modal = document.getElementById("businessModal")
  const content = document.getElementById("businessContent")

  // Load schedules if it's a bookable business
  let schedules = null
  if (business.type === "bookable") {
    try {
      const response = await fetch(`/api/businesses/${businessId}/schedules`)
      if (response.ok) {
        schedules = await response.json()
      }
    } catch (error) {
      console.error(`Error loading schedules for business ${businessId}:`, error)
    }
  }

  // Generate hours display
  let hoursDisplay = business.hours // fallback to static hours
  if (schedules && schedules.length > 0) {
    const openSchedules = schedules.filter(s => s.is_open)
    if (openSchedules.length > 0) {
      const sortedSchedules = openSchedules.sort((a, b) => {
        const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
        return days.indexOf(a.day_of_week) - days.indexOf(b.day_of_week)
      })

      hoursDisplay = sortedSchedules.map(s => `${s.day_of_week}: ${s.open_time} - ${s.close_time}`).join("<br>")
    }
  }

  content.innerHTML = `
        <div style="padding: 1.5rem;">
            <img src="${business.image}" alt="${business.name}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">
            <h3>${business.name}</h3>
            <p style="color: #6b7280; margin-bottom: 1rem;">${getCategoryName(business.category)}</p>

            <div style="margin-bottom: 1.5rem;">
                <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-info-circle"></i> Información</h4>
                <p><i class="fas fa-map-marker-alt"></i> ${business.address}</p>
                <p><i class="fas fa-phone"></i> ${business.phone}</p>
                <p><i class="fas fa-clock"></i> ${hoursDisplay}</p>
                <p><i class="fas fa-star"></i> ${business.rating} estrellas</p>
                ${business.distance ? `<p><i class="fas fa-route"></i> ${business.distance}</p>` : ""}
            </div>

            ${business.services
      ? `
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-list"></i> Servicios</h4>
                    <ul style="list-style: none; padding: 0;">
                        ${business.services.map((service) => `<li style="padding: 0.25rem 0;"><i class="fas fa-check" style="color: #10b981; margin-right: 0.5rem;"></i> ${service}</li>`).join("")}
                    </ul>
                </div>
            `
      : ""
    }

            <div style="display: flex; gap: 1rem;">
                ${business.type === "bookable"
      ? `<button onclick="openBookingModal(${business.id})" class="btn btn-success">
                        <i class="fas fa-calendar-plus"></i> Agendar Cita
                    </button>`
      : `<button onclick="showDirections(${business.id})" class="btn btn-info">
                        <i class="fas fa-directions"></i> Cómo llegar
                    </button>`
    }
                <button onclick="centerOnBusiness(${business.id})" class="btn btn-secondary">
                    <i class="fas fa-map"></i> Ver en mapa
                </button>
            </div>
        </div>
    `

  modal.style.display = "block"
}

// Open booking modal
function openBookingModal(businessId) {
  if (!currentUser) {
    showToast("Debes iniciar sesión para agendar una cita", "warning")
    document.getElementById("loginModal").style.display = "block"
    return
  }

  const business = businesses.find((b) => b.id === businessId)
  if (!business) return

  const modal = document.getElementById("bookingModal")
  const content = document.getElementById("bookingContent")

  // Show loading while fetching schedules
  content.innerHTML = `
    <div style="padding: 1.5rem; text-align: center;">
      <div class="loading-spinner" style="display: inline-block; width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite;"></div>
      <p style="margin-top: 1rem; color: #6b7280;">Cargando horarios disponibles...</p>
    </div>
  `

  modal.style.display = "block"

  // Fetch business schedules
  fetch(`/api/businesses/${businessId}/schedules`)
    .then(response => response.json())
    .then(schedules => {
      // Generate calendar for next 30 days, filtering by open days
      const today = new Date()
      const calendar = []
      for (let i = 1; i <= 30; i++) {
        const date = new Date(today)
        date.setDate(today.getDate() + i)
        const dayName = date.toLocaleDateString("en", { weekday: "long" })
        const schedule = schedules.find(s => s.day_of_week === dayName && s.is_open === 1)
        if (schedule) {
          calendar.push({ date, schedule })
        }
      }

      content.innerHTML = `
        <div style="padding: 1.5rem;">
            <div style="margin-bottom: 1.5rem;">
                <h4>${business.name}</h4>
                <p style="color: #6b7280;">${business.address}</p>
            </div>

            <div style="margin-bottom: 1.5rem;">
                <h4 style="margin-bottom: 1rem;">Selecciona una fecha</h4>
                <div class="booking-calendar">
                    ${calendar
          .slice(0, 14)
          .map(
            ({ date }) => `
                        <div class="calendar-day" data-date="${date.toISOString().split("T")[0]}">
                            <div style="font-size: 0.8rem; color: #6b7280;">${date.toLocaleDateString("es", { weekday: "short" })}</div>
                            <div>${date.getDate()}</div>
                        </div>
                    `,
          )
          .join("")}
                </div>
                ${calendar.length === 0 ? '<p style="color: #ef4444; font-size: 0.9rem;">No hay días disponibles para reserva en las próximas semanas.</p>' : ''}
            </div>

            <div style="margin-bottom: 1.5rem;">
                <h4 style="margin-bottom: 1rem;">Selecciona una hora</h4>
                <div class="time-slots" id="timeSlotsContainer">
                    <p style="color: #6b7280;">Selecciona una fecha para ver los horarios disponibles</p>
                </div>
            </div>

            ${business.services
          ? `
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="margin-bottom: 1rem;">Selecciona un servicio</h4>
                    <select id="selectedService" style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;">
                        <option value="">Seleccionar servicio</option>
                        ${business.services.map((service) => `<option value="${service}">${service}</option>`).join("")}
                    </select>
                </div>
            `
          : ""
        }

            <div style="margin-bottom: 1.5rem;">
                <label for="bookingNotes" style="display: block; margin-bottom: 0.5rem; font-weight: 500;">Notas adicionales (opcional)</label>
                <textarea id="bookingNotes" rows="3" style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;" placeholder="Comentarios o solicitudes especiales..."></textarea>
            </div>

            <button onclick="confirmBooking(${businessId})" class="btn btn-primary btn-full" disabled>
                <i class="fas fa-check"></i> Confirmar Reserva
            </button>
        </div>
    `

      // Add event listeners for calendar
      setTimeout(() => {
        document.querySelectorAll(".calendar-day").forEach((day) => {
          day.addEventListener("click", function () {
            document.querySelectorAll(".calendar-day").forEach((d) => d.classList.remove("selected"))
            this.classList.add("selected")
            loadAvailableTimes(businessId, this.dataset.date)
          })
        })
      }, 100)
    })
    .catch(error => {
      console.error("Error cargando horarios:", error)
      showToast("Error al cargar horarios disponibles", "error")
      modal.style.display = "none"
    })
}

// Load available times for selected date
function loadAvailableTimes(businessId, date) {
  const timeSlotsContainer = document.getElementById("timeSlotsContainer")
  const confirmBtn = document.querySelector("#bookingContent button")

  timeSlotsContainer.innerHTML = `
    <div style="text-align: center; padding: 1rem;">
      <div class="loading-spinner" style="display: inline-block; width: 20px; height: 20px; border: 2px solid #f3f3f3; border-top: 2px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite;"></div>
      <p style="margin-top: 0.5rem; color: #6b7280; font-size: 0.9rem;">Cargando horarios...</p>
    </div>
  `

  fetch(`/api/businesses/${businessId}/available-times?date=${date}`)
    .then(response => response.json())
    .then(availableTimes => {
      if (availableTimes.length === 0) {
        timeSlotsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9rem;">No hay horarios disponibles para esta fecha.</p>'
        confirmBtn.disabled = true
        return
      }

      timeSlotsContainer.innerHTML = availableTimes
        .map(
          (time) => `
            <div class="time-slot" data-time="${time}">${time}</div>
          `,
        )
        .join("")

      // Add event listeners for time slots
      document.querySelectorAll(".time-slot").forEach((slot) => {
        slot.addEventListener("click", function () {
          document.querySelectorAll(".time-slot").forEach((s) => s.classList.remove("selected"))
          this.classList.add("selected")
          confirmBtn.disabled = false
        })
      })

      confirmBtn.disabled = true
    })
    .catch(error => {
      console.error("Error cargando horarios disponibles:", error)
      timeSlotsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.9rem;">Error al cargar horarios disponibles.</p>'
      confirmBtn.disabled = true
    })
}

// Confirm booking
function confirmBooking(businessId) {
  const selectedDate = document.querySelector(".calendar-day.selected")
  const selectedTime = document.querySelector(".time-slot.selected")
  const selectedService = document.getElementById("selectedService")?.value
  const notes = document.getElementById("bookingNotes")?.value

  if (!selectedDate || !selectedTime) {
    showToast("Por favor selecciona fecha y hora", "warning")
    return
  }

  const business = businesses.find((b) => b.id === businessId)

  showLoading()

  fetch("/api/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      businessId,
      date: selectedDate.dataset.date,
      time: selectedTime.dataset.time,
      service: selectedService,
      notes,
    }),
  })
    .then((response) => {
      if (response.status === 409) {
        // Time slot already booked
        return response.json().then(data => {
          throw new Error(data.message || "Este horario ya está reservado")
        })
      }
      return response.json()
    })
    .then((data) => {
      hideLoading()
      if (data.message === "Reserva creada correctamente") {
        document.getElementById("bookingModal").style.display = "none"
        showToast(
          `Cita agendada en ${business.name} para el ${selectedDate.dataset.date} a las ${selectedTime.dataset.time}`,
          "success",
        )
        loadUserBookings() // Reload bookings
        // Reload available times in case of concurrent bookings
        if (document.querySelector(".calendar-day.selected")) {
          loadAvailableTimes(businessId, document.querySelector(".calendar-day.selected").dataset.date)
        }
      } else {
        showToast(data.message || "Error al crear reserva", "error")
      }
    })
    .catch((error) => {
      hideLoading()
      console.error("Error creando reserva:", error)
      showToast(error.message || "Error al crear reserva", "error")
      // Reload available times in case the booking failed due to conflict
      if (document.querySelector(".calendar-day.selected")) {
        loadAvailableTimes(businessId, document.querySelector(".calendar-day.selected").dataset.date)
      }
    })
}

// Show directions
function showDirections(businessId) {
  const business = businesses.find((b) => b.id === businessId)
  if (!business) return

  if (userLocation) {
    const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${business.lat},${business.lng}`
    window.open(url, "_blank")
  } else {
    const url = `https://www.google.com/maps/search/${encodeURIComponent(business.address)}`
    window.open(url, "_blank")
  }
}

// Center on business
function centerOnBusiness(businessId) {
  const business = businesses.find((b) => b.id === businessId)
  if (!business) return

  map.setView([business.lat, business.lng], 16)

  // Find and open the marker popup
  const marker = markers.find((m) => {
    const latLng = m.getLatLng()
    return Math.abs(latLng.lat - business.lat) < 0.0001 && Math.abs(latLng.lng - business.lng) < 0.0001
  })

  if (marker) {
    marker.openPopup()
  }
}

// Center map on user location
function centerMap() {
  if (userLocation) {
    map.setView([userLocation.lat, userLocation.lng], 15)
  } else {
    showToast("Ubicación no disponible", "warning")
  }
}

// Handle login
function handleLogin(e) {
  e.preventDefault()

  const email = document.getElementById("loginEmail").value
  const password = document.getElementById("loginPassword").value

  showLoading()

  fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  })
    .then((response) => response.json())
    .then((data) => {
      hideLoading()
      if (data.message === "Login exitoso") {
        currentUser = data.user
        localStorage.setItem("currentUser", JSON.stringify(currentUser))
        updateUIForLoggedInUser()
        document.getElementById("loginModal").style.display = "none"
        showToast("Sesión iniciada correctamente", "success")
        loadUserBookings()
      } else {
        showToast(data.message || "Credenciales incorrectas", "error")
      }
    })
    .catch((error) => {
      hideLoading()
      console.error("Error en login:", error)
      showToast("Error al iniciar sesión", "error")
    })
}

// Handle register
function handleRegister(e) {
  e.preventDefault()

  const name = document.getElementById("registerName").value
  const email = document.getElementById("registerEmail").value
  const phone = document.getElementById("registerPhone").value
  const password = document.getElementById("registerPassword").value
  const allowLocation = document.getElementById("allowLocation").checked

  // Simulate registration
  showLoading()
  setTimeout(() => {
    hideLoading()

    currentUser = {
      id: Date.now(),
      name: name,
      email: email,
      phone: phone,
    }

    localStorage.setItem("currentUser", JSON.stringify(currentUser))
    updateUIForLoggedInUser()
    document.getElementById("registerModal").style.display = "none"
    showToast("Cuenta creada correctamente", "success")

    if (allowLocation) {
      requestLocation()
    }
  }, 1500)
}

// Handle request service
function handleRequestService(e) {
  e.preventDefault()

  const serviceName = document.getElementById("serviceName").value
  const serviceCategory = document.getElementById("serviceCategory").value
  const serviceDescription = document.getElementById("serviceDescription").value

  // Simulate service request
  showLoading()
  setTimeout(() => {
    hideLoading()
    document.getElementById("requestServiceModal").style.display = "none"
    document.getElementById("requestServiceForm").reset()
    showToast("Solicitud enviada correctamente. Te contactaremos pronto.", "success")

    // Here you would typically send the request to your backend
    console.log("Service request:", {
      serviceName,
      serviceCategory,
      serviceDescription,
      user: currentUser,
    })
  }, 1500)
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
  const loginBtn = document.getElementById("loginBtn")
  const registerBtn = document.getElementById("registerBtn")

  // Show user dashboard option
  loginBtn.textContent = currentUser.name
  loginBtn.onclick = showUserDashboard
  registerBtn.style.display = "none"

  loadUserDashboard()
}



// Show user dashboard
function showUserDashboard() {
  // Hide main sections
  document.querySelector(".search-section").style.display = "none"
  document.querySelector(".map-section").style.display = "none"

  // Show user dashboard
  document.getElementById("userDashboard").style.display = "block"

  loadUserDashboard()
}

// Load user bookings from API
function loadUserBookings() {
  fetch("/api/bookings/my-bookings", {
    credentials: "include",
  })
    .then((response) => response.json())
    .then((bookings) => {
      userBookings = bookings
      displayUserBookings()
    })
    .catch((error) => {
      console.error("Error cargando reservas:", error)
      userBookings = []
      displayUserBookings()
    })
}

// Display user bookings
function displayUserBookings() {
  const userBookingsDiv = document.getElementById("userBookings")

  if (userBookings.length > 0) {
    userBookingsDiv.innerHTML = userBookings
      .map(
        (booking) => `
      <div class="booking-item">
        <h5>${booking.business_name}</h5>
        <p><i class="fas fa-calendar"></i> ${booking.date} a las ${booking.time}</p>
        <p><i class="fas fa-map-marker-alt"></i> ${booking.business_address}</p>
        ${booking.service ? `<p><i class="fas fa-cut"></i> ${booking.service}</p>` : ""}
        <p><i class="fas fa-info-circle"></i> Estado: ${booking.status}</p>
        ${booking.status === "Confirmada" ? `<button class="btn btn-danger btn-small" onclick="cancelBooking(${booking.id})">Cancelar</button>` : ""}
      </div>
    `,
      )
      .join("")
  } else {
    userBookingsDiv.innerHTML = '<p style="color: #6b7280;">No tienes reservas activas</p>'
  }
}

// Cancel booking
function cancelBooking(bookingId) {
  if (confirm("¿Estás seguro de que quieres cancelar esta reserva?")) {
    fetch(`/api/bookings/${bookingId}/cancel`, {
      method: "PUT",
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message === "Reserva cancelada correctamente") {
          showToast("Reserva cancelada correctamente", "success")
          loadUserBookings() // Reload bookings
        } else {
          showToast(data.message || "Error al cancelar la reserva", "error")
        }
      })
      .catch((error) => {
        console.error("Error cancelando reserva:", error)
        showToast("Error al cancelar la reserva", "error")
      })
  }
}

// Load user dashboard
function loadUserDashboard() {
  loadUserBookings()

  const userProfileDiv = document.getElementById("userProfile")

  // Load user profile
  userProfileDiv.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p><strong>Nombre:</strong> ${currentUser.name}</p>
      <p><strong>Email:</strong> ${currentUser.email}</p>
      <p><strong>Teléfono:</strong> ${currentUser.phone}</p>
      <button class="btn btn-primary" onclick="backToMap()">Volver al Mapa</button>
    </div>
  `
}



// Initialize add business map
function initializeAddBusinessMap() {
  if (addBusinessMap) {
    addBusinessMap.remove()
  }

  // Default to Santiago, Chile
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

// Handle add business
function handleAddBusiness(e) {
  e.preventDefault()

  if (!selectedBusinessLocation) {
    showToast("Por favor selecciona una ubicación en el mapa", "warning")
    return
  }

  const name = document.getElementById("businessName").value
  const category = document.getElementById("businessCategory").value
  const phone = document.getElementById("businessPhone").value
  const hours = document.getElementById("businessHours").value
  const address = document.getElementById("businessAddress").value
  const services = document.getElementById("businessServices").value
  const description = document.getElementById("businessDescription").value

  const bookableCategories = ["beauty", "automotive", "health"]
  const type = bookableCategories.includes(category) ? "bookable" : "info-only"

  showLoading()

  setTimeout(() => {
    const newBusiness = {
      id: Date.now(),
      name,
      category,
      type,
      lat: selectedBusinessLocation.lat,
      lng: selectedBusinessLocation.lng,
      address,
      phone,
      rating: 4.0,
      services: services ? services.split(",").map((s) => s.trim()) : null,
      hours,
      description,
      image: `/placeholder.svg?height=200&width=300&query=${category} business in Chile`,
    }

    businesses.push(newBusiness)
    localStorage.setItem("businesses", JSON.stringify(businesses))

    hideLoading()
    document.getElementById("addBusinessModal").style.display = "none"
    document.getElementById("addBusinessForm").reset()
    selectedBusinessLocation = null

    showToast(`Negocio "${name}" agregado correctamente`, "success")

    // Refresh displays
    displayBusinesses(businesses)
    addBusinessMarkers()
    loadAdminDashboard()
  }, 2000)
}

// Load business management
function loadBusinessManagement() {
  const businessList = document.getElementById("businessManagementList")

  businessList.innerHTML = businesses
    .map(
      (business) => `
    <div class="business-item">
      <div class="business-info">
        <h4>${business.name}</h4>
        <p><i class="fas fa-tag"></i> ${getCategoryName(business.category)} (${business.type === "bookable" ? "PYME" : "Empresa"})</p>
        <p><i class="fas fa-map-marker-alt"></i> ${business.address}</p>
        <p><i class="fas fa-phone"></i> ${business.phone}</p>
      </div>
      <div class="business-actions">
        <button class="btn btn-secondary btn-small" onclick="editBusiness(${business.id})">
          <i class="fas fa-edit"></i> Editar
        </button>
        <button class="btn btn-danger btn-small" onclick="deleteBusiness(${business.id})">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </div>
    </div>
  `,
    )
    .join("")
}

// Delete business
function deleteBusiness(businessId) {
  if (confirm("¿Estás seguro de que quieres eliminar este negocio?")) {
    businesses = businesses.filter((b) => b.id !== businessId)
    localStorage.setItem("businesses", JSON.stringify(businesses))

    showToast("Negocio eliminado correctamente", "success")
    loadBusinessManagement()
    displayBusinesses(businesses)
    addBusinessMarkers()
    loadAdminDashboard()
  }
}

// Back to map
function backToMap() {
  document.getElementById("userDashboard").style.display = "none"
  document.querySelector(".search-section").style.display = "block"
  document.querySelector(".map-section").style.display = "block"
}



// Logout
function logout() {
  fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  })
    .then(() => {
      currentUser = null
      localStorage.removeItem("currentUser")
      userBookings = []

      // Show main sections
      document.getElementById("userDashboard").style.display = "none"
      document.querySelector(".search-section").style.display = "block"
      document.querySelector(".map-section").style.display = "block"

      const loginBtn = document.getElementById("loginBtn")
      const registerBtn = document.getElementById("registerBtn")

      loginBtn.textContent = "Iniciar Sesión"
      loginBtn.onclick = () => (document.getElementById("loginModal").style.display = "block")
      registerBtn.style.display = "inline-flex"

      showToast("Sesión cerrada", "success")
    })
    .catch((error) => {
      console.error("Error en logout:", error)
      showToast("Error al cerrar sesión", "error")
    })
}

// Show loading spinner
function showLoading() {
  document.getElementById("loadingSpinner").style.display = "flex"
}

// Hide loading spinner
function hideLoading() {
  document.getElementById("loadingSpinner").style.display = "none"
}

// Show toast notification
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

  // Remove toast after 5 seconds
  setTimeout(() => {
    toast.remove()
  }, 5000)
}
