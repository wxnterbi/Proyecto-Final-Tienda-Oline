const express = require('express')
const router = express.Router()

const verificarToken = require('../middlewares/auth')
const verificarAdmin = require('../middlewares/verificarAdmin')
const verificarCliente = require('../middlewares/verificarCliente')
const {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController')

// Rutas solo para clientes
router.post('/', verificarToken, verificarCliente, crearPedido)
router.get('/mis-pedidos', verificarToken, verificarCliente, obtenerMisPedidos)

// Rutas solo para administrador
router.get('/', verificarToken, verificarAdmin, obtenerTodosLosPedidos)
router.put('/:id/estado', verificarToken, verificarAdmin, actualizarEstadoPedido)

module.exports = router