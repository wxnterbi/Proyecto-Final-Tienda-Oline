require('dotenv').config()

const express = require('express')
const cors = require('cors')
const path = require('path')
const conectarDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const productoRoutes = require('./routes/productoRoutes')
const pedidoRoutes = require('./routes/pedidoRoutes')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Servir archivos estáticos (fotos de productos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rutas
app.use('/auth', authRoutes)
app.use('/productos', productoRoutes)
app.use('/pedidos', pedidoRoutes)

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Manejo de errores
app.use((error, req, res, next) => {
  if (error && error.name === 'MulterError') {
    return res.status(400).json({ mensaje: `Error al subir la imagen: ${error.message}` })
  }

  if (error && error.message === 'Solo se permiten imágenes (jpg, png, gif, webp)') {
    return res.status(400).json({ mensaje: error.message })
  }

  console.error(error)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
})

// Iniciar el servidor y conectar a la base de datos
conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Corriendo en el puerto: http://localhost:${PORT}`)
  })
})