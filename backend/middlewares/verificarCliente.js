// Verificar si el usuario es cliente
const verificarCliente = (req, res, next) => {
  if (req.usuario.rol !== 'cliente') {
    return res.status(403).json({ mensaje: 'Esta ruta es solo para clientes' })
  }

  next()
}

module.exports = verificarCliente