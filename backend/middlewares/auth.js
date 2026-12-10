const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Verificar el token
const verificarToken = async (req, res, next) => {
  const token = req.headers.authorization

  if (!token || !token.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'No se proporcionó un token' })
  }

  const tokenSeparado = token.split(' ')[1]

  try {
    const tokenVerificado = jwt.verify(tokenSeparado, process.env.JWT_SECRET)

    // Buscar el usuario
    const usuario = await Usuario.findById(tokenVerificado.id)

    if (!usuario) {
      return res.status(401).json({ mensaje: 'El usuario del token ya no existe' })
    }

    req.usuario = usuario
    next()
  } catch (error) {
    res.status(401).json({ mensaje: 'Token inválido o expirado' })
  }
}

module.exports = verificarToken