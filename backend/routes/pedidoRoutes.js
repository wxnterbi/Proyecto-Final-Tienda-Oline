const express = require('express')
const router = express.Router()

const verificarToken = require('../middlewares/auth')
const verificarAdmin = require('../middlewares/verificarAdmin')
const {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController')

// Rutas para usuario autenticado / cliente
router.post('/', verificarToken, crearPedido)
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos)

// Rutas solo para administrador
router.get('/', verificarToken, verificarAdmin, obtenerTodosLosPedidos)
router.put('/:id/estado', verificarToken, verificarAdmin, actualizarEstadoPedido)

module.exports = router