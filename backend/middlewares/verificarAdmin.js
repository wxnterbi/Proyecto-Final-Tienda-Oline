// Verificar si el usuario es administrador
const verificarAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes acceso a esta ruta' })
  }

  next()
}

module.exports = verificarAdmin