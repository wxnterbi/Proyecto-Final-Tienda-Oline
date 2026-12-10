const express = require('express')
const router = express.Router()

const {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController')

const verificarToken = require('../middlewares/auth')
const verificarAdmin = require('../middlewares/verificarAdmin')
const upload = require('../middlewares/upload')

// Rutas públicas
router.get('/', obtenerProductos)
router.get('/:id', obtenerProductoPorId)

// Rutas de administrador
router.post('/', verificarToken, verificarAdmin, upload.single('imagen'), crearProducto)
router.put('/:id', verificarToken, verificarAdmin, upload.single('imagen'), actualizarProducto)
router.delete('/:id', verificarToken, verificarAdmin, eliminarProducto)

module.exports = router
