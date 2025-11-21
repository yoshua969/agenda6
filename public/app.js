// API Base URL
const API_BASE = "/api"

// Global variables
let map
let userLocation = null
let businesses = []
let markers = []
let currentCategory = "all"
const L = window.L // Declare the L variable

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  initializeMap()
  setupEventListeners()
  loadBusinesses()
  checkAuthStatus()
})

// Check authentication status
async function checkAuthStatus() {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    })

    if (response.ok) {
      const user = await response.json()
      if (user.role === "admin") {
        window.location.href = "/admin-dashboard.html"
      } else {
        updateUIForLoggedInUser(user)
      }
    }
  } catch (error) {
    console.log("No authenticated user")
  }
}

// Initialize map
function initializeMap() {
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
  setupModalControls()

  document.getElementById("searchInput").addEventListener("input", handleSearch)
  document.getElementById("locationBtn").addEventListener("click", requestLocation)
  document.getElementById("centerMapBtn").addEventListener("click", centerMap)

  // Category buttons
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"))
      this.classList.add("active")
      currentCategory = this.dataset.category
      filterBusinesses()
    })
  })

  // Auth buttons
  document.getElementById("loginBtn").addEventListener("click", () => {
    document.getElementById("loginModal").style.display = "block"
  })

  document.getElementById("adminBtn").addEventListener("click", () => {
    window.location.href = "/admin-dashboard.html"
  })

  document.getElementById("registerBtn").addEventListener("click", () => {
    document.getElementById("registerModal").style.display = "block"
  })

  // Forms
  document.getElementById("loginForm").addEventListener("submit", handleLogin)
  document.getElementById("registerForm").addEventListener("submit", handleRegister)
}

// Setup modal controls
function setupModalControls() {
  const modals = document.querySelectorAll(".modal")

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

// Handle login
async function handleLogin(e) {
  e.preventDefault()

  const email = document.getElementById("loginEmail").value
  const password = document.getElementById("loginPassword").value

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      if (data.user.role === "admin") {
        window.location.href = "/admin-dashboard.html"
      } else {
        window.location.href = "/user-dashboard.html"
      }
    } else {
      showToast(data.message || "Error al iniciar sesión", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Handle register
async function handleRegister(e) {
  e.preventDefault()

  const name = document.getElementById("registerName").value
  const email = document.getElementById("registerEmail").value
  const phone = document.getElementById("registerPhone").value
  const password = document.getElementById("registerPassword").value

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, phone, password }),
    })

    const data = await response.json()

    if (response.ok) {
      showToast("Cuenta creada correctamente", "success")
      document.getElementById("registerModal").style.display = "none"
      document.getElementById("loginModal").style.display = "block"
    } else {
      showToast(data.message || "Error al crear cuenta", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Load businesses
async function loadBusinesses() {
  try {
    const response = await fetch(`${API_BASE}/businesses`)
    const data = await response.json()

    if (response.ok) {
      businesses = data
      displayBusinesses(businesses)
      addBusinessMarkers()
    }
  } catch (error) {
    console.error("Error loading businesses:", error)
  }
}

// Display businesses
async function displayBusinesses(businessList) {
  const resultsList = document.getElementById("resultsList")
  const resultsCount = document.getElementById("resultsCount")

  resultsCount.textContent = `${businessList.length} lugares encontrados`

  if (businessList.length === 0) {
    resultsList.innerHTML = `
            <div style="padding: 2rem; text-align: center; color: #6b7280;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No se encontraron resultados</p>
            </div>
        `
    return
  }

  // Load schedules for bookable businesses
  const businessesWithSchedules = await Promise.all(
    businessList.map(async (business) => {
      if (business.type === "bookable") {
        try {
          const response = await fetch(`${API_BASE}/businesses/${business.id}/schedules`)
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

  resultsList.innerHTML = businessesWithSchedules
    .map(
      (business) => {
        // Generate hours display
        let hoursDisplay = business.hours // fallback to static hours
        if (business.schedules && business.schedules.length > 0) {
          const openSchedules = business.schedules.filter(s => s.is_open)
          if (openSchedules.length > 0) {
            const dayNames = {
              "Lunes": "Lun",
              "Martes": "Mar",
              "Miércoles": "Mié",
              "Jueves": "Jue",
              "Viernes": "Vie",
              "Sábado": "Sáb",
              "Domingo": "Dom"
            }

            // Group schedules by time range
            const scheduleGroups = {}
            openSchedules.forEach(schedule => {
              const timeKey = `${schedule.open_time}-${schedule.close_time}`
              if (!scheduleGroups[timeKey]) {
                scheduleGroups[timeKey] = []
              }
              scheduleGroups[timeKey].push(schedule.day_of_week)
            })

            // Sort groups by earliest day
            const dayOrder = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
            const sortedGroups = Object.keys(scheduleGroups).sort((a, b) => {
              const aDays = scheduleGroups[a].sort((x, y) => dayOrder.indexOf(x) - dayOrder.indexOf(y))
              const bDays = scheduleGroups[b].sort((x, y) => dayOrder.indexOf(x) - dayOrder.indexOf(y))
              return dayOrder.indexOf(aDays[0]) - dayOrder.indexOf(bDays[0])
            })

            // Build display string
            const displayParts = sortedGroups.map(timeKey => {
              const days = scheduleGroups[timeKey].sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b))
              const dayStrings = days.map(day => dayNames[day])

              // Group consecutive days
              const groupedDays = []
              let currentGroup = [dayStrings[0]]

              for (let i = 1; i < dayStrings.length; i++) {
                const currentDayIndex = dayOrder.indexOf(days[i])
                const prevDayIndex = dayOrder.indexOf(days[i - 1])

                if (currentDayIndex === prevDayIndex + 1) {
                  currentGroup.push(dayStrings[i])
                } else {
                  if (currentGroup.length > 1) {
                    groupedDays.push(`${currentGroup[0]}-${currentGroup[currentGroup.length - 1]}`)
                  } else {
                    groupedDays.push(currentGroup[0])
                  }
                  currentGroup = [dayStrings[i]]
                }
              }

              if (currentGroup.length > 1) {
                groupedDays.push(`${currentGroup[0]}-${currentGroup[currentGroup.length - 1]}`)
              } else {
                groupedDays.push(currentGroup[0])
              }

              return `${groupedDays.join(", ")}: ${timeKey}`
            })

            hoursDisplay = displayParts.join(", ")
          }
        }

        return `
        <div class="result-card">
            <div class="result-header">
                <h4 class="result-title">${business.name}</h4>
                <span class="result-category">${getCategoryName(business.category)}</span>
            </div>
            <div class="result-info">
                <span><i class="fas fa-map-marker-alt"></i> ${business.address}</span>
                <span><i class="fas fa-phone"></i> ${business.phone}</span>
                <span><i class="fas fa-clock"></i> ${hoursDisplay}</span>
                <span><i class="fas fa-star"></i> ${business.avg_rating ? `${business.avg_rating} estrellas (${business.review_count} reseñas)` : 'Sin reseñas'}</span>
                ${business.distance ? `<span><i class="fas fa-route"></i> ${business.distance}</span>` : ""}
            </div>
            <div class="result-actions">
                ${business.type === "bookable"
            ? `<button class="btn btn-success btn-small" onclick="openBookingModal(${business.id})">
                        <i class="fas fa-calendar-plus"></i> Agendar
                    </button>
                    <button class="btn btn-info btn-small" onclick="openReviewsModal(${business.id})">
                        <i class="fas fa-star"></i> Reseñas
                    </button>`
            : `<button class="btn btn-info btn-small" onclick="showDirections(${business.id})">
                        <i class="fas fa-directions"></i> Cómo llegar
                    </button>`
          }
                <button class="btn btn-secondary btn-small" onclick="centerOnBusiness(${business.id})">
                    <i class="fas fa-map"></i> Ver en mapa
                </button>
            </div>
        </div>
    `
      },
    )
    .join("")
}

// Add business markers to map
function addBusinessMarkers() {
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

// Open reviews modal
async function openReviewsModal(businessId) {
  try {
    const business = businesses.find((b) => b.id === businessId)
    if (!business) return

    const modal = document.getElementById("reviewsModal")
    const content = document.getElementById("reviewsContent")

    // Get reviews for this business
    const response = await fetch(`${API_BASE}/businesses/${businessId}/reviews`)
    const reviews = response.ok ? await response.json() : []

    content.innerHTML = `
            <div style="padding: 1.5rem;">
                <div style="margin-bottom: 1.5rem;">
                    <h4>Reseñas de ${business.name}</h4>
                    <p style="color: #6b7280;">${business.address}</p>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                        <div class="star-rating">
                            ${generateStars(business.avg_rating || 0)}
                        </div>
                        <span>${business.avg_rating ? `${business.avg_rating} de 5 (${business.review_count} reseñas)` : 'Sin reseñas'}</span>
                    </div>
                </div>

                ${reviews.length > 0 ? `
                    <div class="reviews-list" style="margin-bottom: 1.5rem; max-height: 300px; overflow-y: auto;">
                        ${reviews.map(review => `
                            <div class="review-item" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                                <div class="review-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <div class="star-rating">
                                        ${generateStars(review.rating)}
                                    </div>
                                    <span style="color: #6b7280; font-size: 0.875rem;">${new Date(review.created_at).toLocaleDateString('es-CL')}</span>
                                </div>
                                ${review.comment ? `<p style="margin: 0; color: #374151;">${review.comment}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : '<p style="color: #6b7280; text-align: center; margin-bottom: 1.5rem;">Aún no hay reseñas para este negocio.</p>'}

                <button onclick="openLeaveReviewModal(${businessId})" class="btn btn-primary btn-full">
                    <i class="fas fa-star"></i> Dejar una reseña
                </button>
            </div>
        `

    modal.style.display = "block"
  } catch (error) {
    showToast("Error al cargar reseñas", "error")
  }
}

// Generate star rating HTML
function generateStars(rating) {
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 >= 0.5
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  return `
    ${'<i class="fas fa-star" style="color: #fbbf24;"></i>'.repeat(fullStars)}
    ${hasHalfStar ? '<i class="fas fa-star-half-alt" style="color: #fbbf24;"></i>' : ''}
    ${'<i class="far fa-star" style="color: #d1d5db;"></i>'.repeat(emptyStars)}
  `
}

// Open leave review modal
async function openLeaveReviewModal(businessId) {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    })

    if (!response.ok) {
      showToast("Debes iniciar sesión para dejar una reseña", "warning")
      document.getElementById("loginModal").style.display = "block"
      return
    }

    const business = businesses.find((b) => b.id === businessId)
    if (!business) return

    const modal = document.getElementById("leaveReviewModal")
    const content = document.getElementById("leaveReviewContent")

    content.innerHTML = `
            <div style="padding: 1.5rem;">
                <div style="margin-bottom: 1.5rem;">
                    <h4>Dejar reseña para ${business.name}</h4>
                    <p style="color: #6b7280;">${business.address}</p>
                </div>

                <div style="margin-bottom: 1.5rem;">
                    <h4 style="margin-bottom: 1rem;">Calificación</h4>
                    <div class="rating-input" id="ratingInput">
                        ${[1, 2, 3, 4, 5].map(star => `
                            <i class="far fa-star star-rating-input" data-rating="${star}" style="font-size: 2rem; color: #d1d5db; cursor: pointer; margin: 0 0.25rem;"></i>
                        `).join('')}
                    </div>
                </div>

                <div style="margin-bottom: 1.5rem;">
                    <label for="reviewComment" style="display: block; margin-bottom: 0.5rem; font-weight: 500;">Comentario (opcional)</label>
                    <textarea id="reviewComment" rows="4" style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;" placeholder="Comparte tu experiencia..."></textarea>
                </div>

                <button onclick="submitReview(${businessId})" class="btn btn-primary btn-full">
                    <i class="fas fa-paper-plane"></i> Enviar reseña
                </button>
            </div>
        `

    modal.style.display = "block"

    // Add star rating interaction
    setTimeout(() => {
      const stars = document.querySelectorAll('.star-rating-input')
      let selectedRating = 0

      stars.forEach((star, index) => {
        star.addEventListener('click', function () {
          selectedRating = parseInt(this.dataset.rating)
          stars.forEach((s, i) => {
            if (i < selectedRating) {
              s.className = 'fas fa-star star-rating-input'
              s.style.color = '#fbbf24'
            } else {
              s.className = 'far fa-star star-rating-input'
              s.style.color = '#d1d5db'
            }
          })
        })

        star.addEventListener('mouseover', function () {
          const rating = parseInt(this.dataset.rating)
          stars.forEach((s, i) => {
            if (i < rating) {
              s.style.color = '#fbbf24'
            }
          })
        })

        star.addEventListener('mouseout', function () {
          stars.forEach((s, i) => {
            if (i < selectedRating) {
              s.style.color = '#fbbf24'
            } else {
              s.style.color = '#d1d5db'
            }
          })
        })
      })
    }, 100)
  } catch (error) {
    showToast("Error al cargar formulario de reseña", "error")
  }
}

// Submit review
async function submitReview(businessId) {
  const rating = document.querySelectorAll('.star-rating-input.fas').length
  const comment = document.getElementById("reviewComment").value.trim()

  if (rating === 0) {
    showToast("Por favor selecciona una calificación", "warning")
    return
  }

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        businessId,
        rating,
        comment: comment || null,
      }),
    })

    const data = await response.json()

    if (response.ok) {
      document.getElementById("leaveReviewModal").style.display = "none"
      document.getElementById("reviewsModal").style.display = "none"
      showToast("Reseña enviada correctamente", "success")

      // Reload businesses to update ratings
      await loadBusinesses()
      displayBusinesses(businesses)
    } else {
      showToast(data.message || "Error al enviar reseña", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Open booking modal
async function openBookingModal(businessId) {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    })

    if (!response.ok) {
      showToast("Debes iniciar sesión para agendar una cita", "warning")
      document.getElementById("loginModal").style.display = "block"
      return
    }

    const business = businesses.find((b) => b.id === businessId)
    if (!business) return

    const modal = document.getElementById("bookingModal")
    const content = document.getElementById("bookingContent")

    // Generate calendar for next 30 days, filtered by business schedules
    const today = new Date()
    const calendar = []

    // Map day names to getDay() values (0=Sunday, 1=Monday, etc.)
    const dayMap = {
      "Domingo": 0,
      "Lunes": 1,
      "Martes": 2,
      "Miércoles": 3,
      "Jueves": 4,
      "Viernes": 5,
      "Sábado": 6
    }

    // Get open days for this business
    const openDays = business.schedules
      ? business.schedules.filter(s => s.is_open).map(s => dayMap[s.day_of_week])
      : [1, 2, 3, 4, 5, 6] // Default weekdays if no schedules

    // Generate dates and filter by open days
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      if (openDays.includes(date.getDay())) {
        calendar.push(date)
      }
    }

    // Limit to first 14 available dates
    calendar.splice(14)

    // Generate time slots
    const timeSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
      "16:30",
      "17:00",
      "17:30",
      "18:00",
      "18:30",
    ]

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
        .map(
          (date) => `
                            <div class="calendar-day" data-date="${date.toISOString().split("T")[0]}">
                                <div style="font-size: 0.8rem; color: #6b7280;">${date.toLocaleDateString("es", { weekday: "short" })}</div>
                                <div>${date.getDate()}</div>
                            </div>
                        `,
        )
        .join("")}
                    </div>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="margin-bottom: 1rem;">Selecciona una hora</h4>
                    <div class="time-slots">
                        ${timeSlots
        .map(
          (time) => `
                            <div class="time-slot" data-time="${time}">${time}</div>
                        `,
        )
        .join("")}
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
                
                <button onclick="confirmBooking(${businessId})" class="btn btn-primary btn-full">
                    <i class="fas fa-check"></i> Confirmar Reserva
                </button>
            </div>
        `

    modal.style.display = "block"

    // Add event listeners for calendar and time slots
    setTimeout(() => {
      document.querySelectorAll(".calendar-day").forEach((day) => {
        day.addEventListener("click", function () {
          document.querySelectorAll(".calendar-day").forEach((d) => d.classList.remove("selected"))
          this.classList.add("selected")
        })
      })

      document.querySelectorAll(".time-slot").forEach((slot) => {
        slot.addEventListener("click", function () {
          document.querySelectorAll(".time-slot").forEach((s) => s.classList.remove("selected"))
          this.classList.add("selected")
        })
      })
    }, 100)
  } catch (error) {
    showToast("Error al cargar el formulario de reserva", "error")
  }
}

// Confirm booking
async function confirmBooking(businessId) {
  const selectedDate = document.querySelector(".calendar-day.selected")
  const selectedTime = document.querySelector(".time-slot.selected")
  const selectedService = document.getElementById("selectedService")?.value
  const notes = document.getElementById("bookingNotes")?.value

  if (!selectedDate || !selectedTime) {
    showToast("Por favor selecciona fecha y hora", "warning")
    return
  }

  showLoading()

  try {
    const response = await fetch(`${API_BASE}/bookings`, {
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

    const data = await response.json()

    if (response.ok) {
      document.getElementById("bookingModal").style.display = "none"
      showToast("Cita agendada correctamente", "success")
    } else {
      showToast(data.message || "Error al agendar cita", "error")
    }
  } catch (error) {
    showToast("Error de conexión", "error")
  } finally {
    hideLoading()
  }
}

// Utility functions
function handleSearch(e) {
  const query = e.target.value.toLowerCase()
  const filteredBusinesses = businesses.filter(
    (business) =>
      business.name.toLowerCase().includes(query) ||
      business.services?.some((service) => service.toLowerCase().includes(query)),
  )
  displayBusinesses(filteredBusinesses)
}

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
  }
}

function filterBusinesses() {
  let filteredBusinesses = businesses

  if (currentCategory !== "all") {
    filteredBusinesses = businesses.filter((business) => business.category === currentCategory)
  }

  displayBusinesses(filteredBusinesses)
}

function updateBusinessDistances() {
  businesses.forEach((business) => {
    if (userLocation) {
      const distance = calculateDistance(userLocation, { lat: business.lat, lng: business.lng })
      business.distance = `${distance.toFixed(1)} km`
    }
  })
}

function calculateDistance(point1, point2) {
  const R = 6371
  const dLat = deg2rad(point2.lat - point1.lat)
  const dLon = deg2rad(point2.lng - point1.lng)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(point1.lat)) * Math.cos(deg2rad(point2.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function deg2rad(deg) {
  return deg * (Math.PI / 180)
}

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

function centerOnBusiness(businessId) {
  const business = businesses.find((b) => b.id === businessId)
  if (!business) return

  map.setView([business.lat, business.lng], 16)
}

function centerMap() {
  if (userLocation) {
    map.setView([userLocation.lat, userLocation.lng], 15)
  } else {
    showToast("Ubicación no disponible", "warning")
  }
}

function updateUIForLoggedInUser(user) {
  const loginBtn = document.getElementById("loginBtn")
  const registerBtn = document.getElementById("registerBtn")

  loginBtn.textContent = user.name
  loginBtn.onclick = () => (window.location.href = "/user-dashboard.html")
  registerBtn.style.display = "none"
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
