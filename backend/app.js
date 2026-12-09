require('dotenv').config()

const express = require('express')
const cors = require('cors')
const conectarDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Rutas
app.use('/auth', authRoutes)

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Iniciar el servidor y conectar a la base de datos
conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Corriendo en el puerto: http://localhost:${PORT}`)
  })
})