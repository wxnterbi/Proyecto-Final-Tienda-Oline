const express = require('express')
const router = express.Router()

const { registrarUsuario, iniciarSesion, obtenerPerfil } = require('../controllers/authController')
const verificarToken = require('../middlewares/auth')
const verificarAdmin = require('../middlewares/verificarAdmin')

// Ruta para registrar un usuario
router.post('/registro', registrarUsuario)

// Ruta para iniciar sesión
router.post('/login', iniciarSesion)

// Ruta para consultar el perfil
router.get('/perfil', verificarToken, obtenerPerfil)

// Ruta para administradores
router.get('/admin', verificarToken, verificarAdmin, (req, res) => {
  res.status(200).json({ mensaje: 'Acceso como administrador' })
})

module.exports = router