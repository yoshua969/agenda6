const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const cookieParser = require("cookie-parser")
const path = require("path")
const { getConnection } = require("./database/config")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3000
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here"

// Middleware
app.use(express.json())
app.use(cookieParser())
app.use(express.static("public"))

let db

function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err)
      else resolve({ lastID: this.lastID, changes: this.changes })
    })
  })
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

async function initializeDatabase() {
  try {
    db = await getConnection()

    // Initialize database tables
    await createTables()
    await createAdminUser()
    await insertSampleBusinesses()
  } catch (err) {
    console.error("❌ Error inicializando la base de datos:", err)
    process.exit(1)
  }
}

async function createTables() {
  try {
    // Users table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Businesses table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS businesses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        type TEXT NOT NULL,
        business_type TEXT DEFAULT 'pyme',
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        hours TEXT,
        services TEXT,
        rating REAL DEFAULT 4.0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await runQuery(`
      CREATE TABLE IF NOT EXISTS business_schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        business_id INTEGER NOT NULL,
        day_of_week TEXT NOT NULL,
        is_open INTEGER DEFAULT 1,
        open_time TEXT,
        close_time TEXT,
        booking_interval INTEGER DEFAULT 30,
        FOREIGN KEY (business_id) REFERENCES businesses (id) ON DELETE CASCADE
      )
    `)

    // Reviews table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        business_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        rating INTEGER NOT NULL,
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (business_id) REFERENCES businesses (id),
        FOREIGN KEY (user_id) REFERENCES users (id)
      )
    `)

    // Bookings table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        business_id INTEGER NOT NULL,
        business_name TEXT NOT NULL,
        business_address TEXT NOT NULL,
        user_name TEXT NOT NULL,
        user_email TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        service TEXT,
        notes TEXT,
        status TEXT DEFAULT 'Confirmada',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (business_id) REFERENCES businesses (id)
      )
    `)

    console.log("✅ Tablas creadas correctamente")
  } catch (err) {
    console.error("Error creando tablas:", err)
  }
}

async function createAdminUser() {
  try {
    const adminPassword = await bcrypt.hash("admin123", 10)

    const existingAdmin = await getQuery("SELECT id FROM users WHERE email = ?", ["admin@bookingmap.cl"])
    if (existingAdmin.length === 0) {
      await runQuery("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
        "Administrador",
        "admin@bookingmap.cl",
        adminPassword,
        "admin"
      ])
    }

    console.log("Usuario administrador creado")
  } catch (err) {
    console.error("Error creando usuario admin:", err)
  }
}

async function insertSampleBusinesses() {
  try {
    // Clear existing businesses first
    await runQuery("DELETE FROM businesses")
    await runQuery("DELETE FROM business_schedules")

    const sampleBusinesses = [
      // 5 PYMEs
      {
        name: "Salón de Belleza Elegance",
        category: "beauty",
        type: "bookable",
        business_type: "pyme",
        lat: -33.4489,
        lng: -70.6693,
        address: "Av. Providencia 1234, Providencia, Santiago, Chile",
        phone: "+56 9 1234 5678",
        hours: "Lun-Sáb: 9:00-19:00",
        services: JSON.stringify(["Corte de cabello", "Barba", "Peinado", "Tratamiento capilar"]),
        schedules: [
          { day_of_week: "Monday", is_open: true, open_time: "09:00", close_time: "19:00" },
          { day_of_week: "Tuesday", is_open: true, open_time: "09:00", close_time: "19:00" },
          { day_of_week: "Wednesday", is_open: true, open_time: "09:00", close_time: "19:00" },
          { day_of_week: "Thursday", is_open: true, open_time: "09:00", close_time: "19:00" },
          { day_of_week: "Friday", is_open: true, open_time: "09:00", close_time: "19:00" },
          { day_of_week: "Saturday", is_open: true, open_time: "09:00", close_time: "19:00" },
        ],
      },
      {
        name: "Clínica Médica Familiar",
        category: "health",
        type: "bookable",
        business_type: "pyme",
        lat: -33.4378,
        lng: -70.6504,
        address: "Av. Las Condes 5678, Las Condes, Santiago, Chile",
        phone: "+56 9 8765 4321",
        hours: "Lun-Vie: 9:00-18:00",
        services: JSON.stringify(["Consulta general", "Pediatría", "Ginecología", "Medicina interna"]),
        schedules: [
          { day_of_week: "Monday", is_open: true, open_time: "09:00", close_time: "18:00" },
          { day_of_week: "Tuesday", is_open: true, open_time: "09:00", close_time: "18:00" },
          { day_of_week: "Wednesday", is_open: true, open_time: "09:00", close_time: "18:00" },
          { day_of_week: "Thursday", is_open: true, open_time: "09:00", close_time: "18:00" },
          { day_of_week: "Friday", is_open: true, open_time: "09:00", close_time: "18:00" },
        ],
      },
      {
        name: "Taller AutoRepar",
        category: "automotive",
        type: "bookable",
        business_type: "pyme",
        lat: -33.4734,
        lng: -70.6412,
        address: "Av. Vicuña Mackenna 3456, Ñuñoa, Santiago, Chile",
        phone: "+56 9 5555 1234",
        hours: "Lun-Vie: 8:00-18:00, Sáb: 8:00-13:00",
        services: JSON.stringify(["Mantención", "Reparaciones", "Cambio de aceite", "Revisión técnica"]),
        schedules: [
          { day_of_week: "Monday", is_open: true, open_time: "08:00", close_time: "18:00" },
          { day_of_week: "Tuesday", is_open: true, open_time: "08:00", close_time: "18:00" },
          { day_of_week: "Wednesday", is_open: true, open_time: "08:00", close_time: "18:00" },
          { day_of_week: "Thursday", is_open: true, open_time: "08:00", close_time: "18:00" },
          { day_of_week: "Friday", is_open: true, open_time: "08:00", close_time: "18:00" },
          { day_of_week: "Saturday", is_open: true, open_time: "08:00", close_time: "13:00" },
        ],
      },
      {
        name: "Restaurante Casa de Comidas",
        category: "food",
        type: "info-only",
        business_type: "pyme",
        lat: -33.4412,
        lng: -70.6734,
        address: "Av. Providencia 2468, Providencia, Santiago, Chile",
        phone: "+56 2 3456 7890",
        hours: "Lun-Dom: 12:00-23:00",
        services: null,
      },
      {
        name: "Tienda de Ropa Moderna",
        category: "shopping",
        type: "info-only",
        business_type: "pyme",
        lat: -33.4256,
        lng: -70.6044,
        address: "Av. Vitacura 1357, Vitacura, Santiago, Chile",
        phone: "+56 2 4567 8901",
        hours: "Lun-Sáb: 10:00-20:00",
        services: null,
      },
      // 5 Empresas
      {
        name: "Spa Corporativo Relax",
        category: "beauty",
        type: "bookable",
        business_type: "empresa",
        lat: -33.4567,
        lng: -70.6489,
        address: "Av. Apoquindo 4567, Las Condes, Santiago, Chile",
        phone: "+56 9 1111 2222",
        hours: "Lun-Vie: 8:00-20:00, Sáb: 9:00-18:00",
        services: JSON.stringify(["Masajes corporales", "Tratamientos faciales", "Terapias de relajación"]),
        schedules: [
          { day_of_week: "Monday", is_open: true, open_time: "08:00", close_time: "20:00" },
          { day_of_week: "Tuesday", is_open: true, open_time: "08:00", close_time: "20:00" },
          { day_of_week: "Wednesday", is_open: true, open_time: "08:00", close_time: "20:00" },
          { day_of_week: "Thursday", is_open: true, open_time: "08:00", close_time: "20:00" },
          { day_of_week: "Friday", is_open: true, open_time: "08:00", close_time: "20:00" },
          { day_of_week: "Saturday", is_open: true, open_time: "09:00", close_time: "18:00" },
        ],
      },
      {
        name: "Hospital Central Santiago",
        category: "health",
        type: "bookable",
        business_type: "empresa",
        lat: -33.4678,
        lng: -70.6234,
        address: "Av. Tobalaba 7890, Ñuñoa, Santiago, Chile",
        phone: "+56 9 3333 4444",
        hours: "24/7",
        services: JSON.stringify(["Emergencias", "Consultas especializadas", "Cirugías", "Hospitalización"]),
        schedules: [
          { day_of_week: "Monday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Tuesday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Wednesday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Thursday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Friday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Saturday", is_open: true, open_time: "00:00", close_time: "23:59" },
          { day_of_week: "Sunday", is_open: true, open_time: "00:00", close_time: "23:59" },
        ],
      },
      {
        name: "Concesionaria Autos Chile",
        category: "automotive",
        type: "info-only",
        business_type: "empresa",
        lat: -33.4789,
        lng: -70.6123,
        address: "Av. Irarrázaval 5678, Ñuñoa, Santiago, Chile",
        phone: "+56 9 5555 6666",
        hours: "Lun-Sáb: 9:00-19:00",
        services: null,
      },
      {
        name: "Cadena de Cafeterías Express",
        category: "food",
        type: "info-only",
        business_type: "empresa",
        lat: -33.4890,
        lng: -70.6012,
        address: "Av. La Chascona 3456, La Reina, Santiago, Chile",
        phone: "+56 9 7777 8888",
        hours: "Lun-Dom: 6:00-22:00",
        services: null,
      },
      {
        name: "Centro Comercial Plaza Mayor",
        category: "shopping",
        type: "info-only",
        business_type: "empresa",
        lat: -33.4123,
        lng: -70.6789,
        address: "Av. Manuel Montt 1234, Providencia, Santiago, Chile",
        phone: "+56 2 9999 0000",
        hours: "Lun-Dom: 10:00-21:00",
        services: null,
      },
    ]

    for (const business of sampleBusinesses) {
      const servicesJson = business.services ? JSON.stringify(business.services) : null
      const hoursText =
        business.schedules && business.schedules.length > 0 ? `Ver horarios detallados` : "Horarios no especificados"

      const result = await runQuery(
        "INSERT INTO businesses (name, category, type, business_type, lat, lng, address, phone, hours, services) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [business.name, business.category, business.type, business.business_type, business.lat, business.lng, business.address, business.phone, hoursText, servicesJson]
      )

      const businessId = result.lastID

      // Insert schedules if PYME
      if (business.schedules && business.schedules.length > 0) {
        for (const schedule of business.schedules) {
          await runQuery(
            "INSERT INTO business_schedules (business_id, day_of_week, is_open, open_time, close_time, booking_interval) VALUES (?, ?, ?, ?, ?, ?)",
            [businessId, schedule.day_of_week, schedule.is_open ? 1 : 0, schedule.open_time, schedule.close_time, schedule.booking_interval || 30]
          )
        }
      }
    }

    console.log("Negocios de ejemplo insertados")
  } catch (err) {
    console.error("Error insertando negocios:", err)
  }
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token

  if (!token) {
    return res.status(401).json({ message: "Token de acceso requerido" })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Token inválido" })
    }
    req.user = user
    next()
  })
}

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Acceso denegado. Se requieren permisos de administrador." })
  }
  next()
}

// Routes

// Auth routes
app.post("/api/auth/register", async (req, res) => {
  const { name, email, phone, password } = req.body

  try {
    const hashedPassword = await bcrypt.hash(password, 10)

    await runQuery("INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)", [name, email, phone, hashedPassword])

    res.status(201).json({
      message: "Usuario creado correctamente",
    })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      // Unique constraint violation
      return res.status(400).json({ message: "El email ya está registrado" })
    }
    console.error("Error en registro:", error)
    res.status(500).json({ message: "Error del servidor" })
  }
})

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body

  try {
    const users = await getQuery("SELECT * FROM users WHERE email = ?", [email])

    const user = users[0]

    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas" })
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return res.status(401).json({ message: "Credenciales inválidas" })
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" })

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    })

    res.json({
      message: "Login exitoso",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Error en login:", error)
    res.status(500).json({ message: "Error del servidor" })
  }
})

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const users = await getQuery("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?", [req.user.id])

    const user = users[0]
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }

    res.json(user)
  } catch (error) {
    console.error("Error obteniendo usuario:", error)
    res.status(500).json({ message: "Error del servidor" })
  }
})

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token")
  res.json({ message: "Logout exitoso" })
})

// Business routes
app.get("/api/businesses", async (req, res) => {
  try {
    const businesses = await getQuery("SELECT * FROM businesses ORDER BY created_at DESC")

    // Parse services JSON and get ratings
    const businessesWithServices = await Promise.all(
      businesses.map(async (business) => {
        const services = business.services ? JSON.parse(business.services) : null

        // Get average rating
        const ratings = await getQuery(`
          SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
          FROM reviews
          WHERE business_id = ?
        `, [business.id])

        const avgRating = ratings[0].avg_rating ? parseFloat(ratings[0].avg_rating).toFixed(1) : null
        const reviewCount = ratings[0].review_count || 0

        return {
          ...business,
          services,
          avg_rating: avgRating,
          review_count: reviewCount
        }
      })
    )

    res.json(businessesWithServices)
  } catch (error) {
    console.error("Error obteniendo negocios:", error)
    res.status(500).json({ message: "Error al cargar negocios" })
  }
})

app.post("/api/businesses", authenticateToken, requireAdmin, async (req, res) => {
  const { name, category, type, business_type, lat, lng, address, phone, services, schedules, booking_interval } =
    req.body

  try {
    const servicesJson = services ? JSON.stringify(services) : null
    const hoursText = schedules && schedules.length > 0 ? `Ver horarios detallados` : "Horarios no especificados"

    const result = await runQuery(
      "INSERT INTO businesses (name, category, type, business_type, lat, lng, address, phone, hours, services) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [name, category, type, business_type, lat, lng, address, phone, hoursText, servicesJson]
    )

    const businessId = result.lastID

    // Insert schedules if PYME
    if (schedules && schedules.length > 0) {
      for (const schedule of schedules) {
        await runQuery(
          "INSERT INTO business_schedules (business_id, day_of_week, is_open, open_time, close_time, booking_interval) VALUES (?, ?, ?, ?, ?, ?)",
          [businessId, schedule.day_of_week, schedule.is_open ? 1 : 0, schedule.open_time, schedule.close_time, schedule.booking_interval || booking_interval || 30]
        )
      }
    }

    res.status(201).json({
      message: "Negocio creado correctamente",
      businessId: businessId,
    })
  } catch (error) {
    console.error("Error creando negocio:", error)
    res.status(500).json({ message: "Error al crear negocio" })
  }
})

app.delete("/api/businesses/:id", authenticateToken, requireAdmin, async (req, res) => {
  const businessId = req.params.id

  try {
    const result = await runQuery("DELETE FROM businesses WHERE id = ?", [businessId])

    if (result.changes === 0) {
      return res.status(404).json({ message: "Negocio no encontrado" })
    }

    res.json({ message: "Negocio eliminado correctamente" })
  } catch (error) {
    console.error("Error eliminando negocio:", error)
    res.status(500).json({ message: "Error al eliminar negocio" })
  }
})

// Get business schedules
app.get("/api/businesses/:id/schedules", async (req, res) => {
  const businessId = req.params.id

  try {
    const schedules = await getQuery("SELECT * FROM business_schedules WHERE business_id = ? ORDER BY CASE day_of_week WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3 WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 WHEN 'Sunday' THEN 7 END", [businessId])

    res.json(schedules)
  } catch (error) {
    console.error("Error obteniendo horarios del negocio:", error)
    res.status(500).json({ message: "Error al cargar horarios" })
  }
})

// Get available times for a business on a specific date
app.get("/api/businesses/:id/available-times", async (req, res) => {
  const businessId = req.params.id
  const date = req.query.date // YYYY-MM-DD

  try {
    // Get schedules for the business
    const schedules = await getQuery("SELECT * FROM business_schedules WHERE business_id = ? AND is_open = 1", [businessId])

    // Find schedule for the day
    const dayName = new Date(date).toLocaleDateString("en", { weekday: "long" })
    const schedule = schedules.find(s => s.day_of_week === dayName)

    if (!schedule) {
      return res.json([]) // No available times
    }

    // Generate time slots
    const timeSlots = []
    const [openHour, openMin] = schedule.open_time.split(':').map(Number)
    const [closeHour, closeMin] = schedule.close_time.split(':').map(Number)
    let currentTime = openHour * 60 + openMin
    const endTime = closeHour * 60 + closeMin
    const interval = schedule.booking_interval || 30

    while (currentTime < endTime) {
      const hour = Math.floor(currentTime / 60)
      const min = currentTime % 60
      const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
      timeSlots.push(timeString)
      currentTime += interval
    }

    // Get booked times for that date and business
    const booked = await getQuery("SELECT time FROM bookings WHERE business_id = ? AND date = ? AND status != 'Cancelada'", [businessId, date])
    const bookedTimes = booked.map(b => b.time)

    // Filter available times
    const availableTimes = timeSlots.filter(t => !bookedTimes.includes(t))

    res.json(availableTimes)
  } catch (error) {
    console.error("Error obteniendo horarios disponibles:", error)
    res.status(500).json({ message: "Error al cargar horarios disponibles" })
  }
})

// Reviews routes
app.get("/api/businesses/:id/reviews", async (req, res) => {
  try {
    const businessId = parseInt(req.params.id)

    if (!businessId || businessId <= 0) {
      return res.status(400).json({ message: "ID de negocio inválido" })
    }

    // Check if business exists
    const businessCheck = await getQuery("SELECT id FROM businesses WHERE id = ?", [businessId])
    if (businessCheck.length === 0) {
      return res.status(404).json({ message: "Negocio no encontrado" })
    }

    const reviews = await getQuery(`
      SELECT r.*, u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.business_id = ?
      ORDER BY r.created_at DESC
    `, [businessId])

    res.json(reviews)
  } catch (error) {
    console.error("Error obteniendo reseñas:", error)
    res.status(500).json({ message: "Error al cargar reseñas" })
  }
})

app.post("/api/reviews", authenticateToken, async (req, res) => {
  try {
    const businessId = parseInt(req.body.businessId)
    const rating = parseInt(req.body.rating)
    const comment = req.body.comment
    const userId = parseInt(req.user.id)

    if (!businessId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Datos inválidos" })
    }

    // Check if business exists
    const businessCheck = await getQuery("SELECT id FROM businesses WHERE id = ?", [businessId])
    if (businessCheck.length === 0) {
      return res.status(404).json({ message: "Negocio no encontrado" })
    }

    // Check if user already reviewed this business
    const existingReview = await getQuery(
      "SELECT id FROM reviews WHERE business_id = ? AND user_id = ?",
      [businessId, userId]
    )

    if (existingReview.length > 0) {
      return res.status(400).json({ message: "Ya has dejado una reseña para este negocio" })
    }

    await runQuery(
      "INSERT INTO reviews (business_id, user_id, rating, comment) VALUES (?, ?, ?, ?)",
      [businessId, userId, rating, comment]
    )

    res.json({ message: "Reseña creada correctamente" })
  } catch (error) {
    console.error("Error creando reseña:", error)
    res.status(500).json({ message: "Error al crear reseña" })
  }
})

// Booking routes
app.post("/api/bookings", authenticateToken, async (req, res) => {
  const { businessId, date, time, service, notes } = req.body
  const userId = req.user.id

  try {
    // Get business info
    const businesses = await getQuery("SELECT * FROM businesses WHERE id = ?", [businessId])

    const business = businesses[0]
    if (!business) {
      return res.status(404).json({ message: "Negocio no encontrado" })
    }

    // Get user info
    const users = await getQuery("SELECT * FROM users WHERE id = ?", [userId])

    const user = users[0]
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }

    // Check if time slot is already booked
    const existingBooking = await getQuery(
      "SELECT id FROM bookings WHERE business_id = ? AND date = ? AND time = ? AND status != 'Cancelada'",
      [businessId, date, time]
    )

    if (existingBooking.length > 0) {
      return res.status(409).json({ message: "Este horario ya está reservado" })
    }

    // Create booking
    await runQuery(
      "INSERT INTO bookings (user_id, business_id, business_name, business_address, user_name, user_email, date, time, service, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [userId, businessId, business.name, business.address, user.name, user.email, date, time, service, notes]
    )

    res.status(201).json({
      message: "Reserva creada correctamente",
    })
  } catch (error) {
    console.error("Error creando reserva:", error)
    res.status(500).json({ message: "Error al crear reserva" })
  }
})

app.get("/api/bookings/my-bookings", authenticateToken, async (req, res) => {
  try {
    const bookings = await getQuery("SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC", [req.user.id])

    res.json(bookings)
  } catch (error) {
    console.error("Error obteniendo reservas del usuario:", error)
    res.status(500).json({ message: "Error al cargar reservas" })
  }
})

app.get("/api/bookings", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const bookings = await getQuery("SELECT * FROM bookings ORDER BY created_at DESC")

    res.json(bookings)
  } catch (error) {
    console.error("Error obteniendo todas las reservas:", error)
    res.status(500).json({ message: "Error al cargar reservas" })
  }
})

app.put("/api/bookings/:id/cancel", authenticateToken, async (req, res) => {
  const bookingId = req.params.id
  const userId = req.user.id

  try {
    const result = await runQuery("UPDATE bookings SET status = 'Cancelada' WHERE id = ? AND user_id = ?", [bookingId, userId])

    if (result.changes === 0) {
      return res.status(404).json({ message: "Reserva no encontrada" })
    }

    res.json({ message: "Reserva cancelada correctamente" })
  } catch (error) {
    console.error("Error cancelando reserva:", error)
    res.status(500).json({ message: "Error al cancelar reserva" })
  }
})

// Serve static files
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})

app.get("/user-dashboard.html", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "user-dashboard.html"))
})

app.get("/admin-dashboard.html", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin-dashboard.html"))
})

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`)
      console.log("📋 Credenciales de administrador:")
      console.log("   📧 Email: admin@bookingmap.cl")
      console.log("   🔑 Contraseña: admin123")
      console.log("🗄️  Base de datos: SQLite")
      console.log("📁 Carpeta database: ./database/")
    })
  })
  .catch((err) => {
    console.error("❌ Error inicializando la aplicación:", err)
    process.exit(1)
  })
