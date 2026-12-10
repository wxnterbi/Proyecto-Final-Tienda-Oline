const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

const ESTADOS_VALIDOS = ['pendiente', 'enviado', 'entregado']

// POST /pedidos - Crear pedido desde el carrito (cliente)
const crearPedido = async (req, res) => {
  try {
    const { items } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío o no tiene productos válidos' })
    }

    // Agrupar cantidades si viene el mismo producto repetido
    const cantidadesPorProducto = new Map()
    for (const item of items) {
      const idProducto = item.producto || item._id
      const cantidad = Number(item.cantidad)

      if (!idProducto || !Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'Cada producto debe tener un ID válido y una cantidad entera mayor o igual a 1' })
      }

      const actual = cantidadesPorProducto.get(String(idProducto)) || 0
      cantidadesPorProducto.set(String(idProducto), actual + cantidad)
    }

    const itemsConfirmados = []
    let totalCalculado = 0

    // Validar existencia y stock en BD antes de descontar
    for (const [idProducto, cantidadSolicitada] of cantidadesPorProducto.entries()) {
      const productoDB = await Producto.findById(idProducto)

      if (!productoDB) {
        return res.status(404).json({ mensaje: `Producto no encontrado: ${idProducto}` })
      }

      if (productoDB.stock < cantidadSolicitada) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${productoDB.nombre}". Disponible: ${productoDB.stock}, solicitado: ${cantidadSolicitada}`
        })
      }

      const subtotal = productoDB.precio * cantidadSolicitada
      totalCalculado += subtotal

      itemsConfirmados.push({
        producto: productoDB._id,
        nombre: productoDB.nombre,
        precio: productoDB.precio,
        cantidad: cantidadSolicitada,
        _productoDoc: productoDB
      })
    }

    // Descontar stock de cada producto
    for (const item of itemsConfirmados) {
      item._productoDoc.stock -= item.cantidad
      await item._productoDoc.save()
    }

    const pedidoCreado = await Pedido.create({
      usuario: req.usuario._id,
      items: itemsConfirmados.map(({ producto, nombre, precio, cantidad }) => ({
        producto,
        nombre,
        precio,
        cantidad
      })),
      total: Number(totalCalculado.toFixed(2)),
      estado: 'pendiente',
      fecha: new Date()
    })

    return res.status(201).json(pedidoCreado)
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ mensaje: 'ID de producto inválido' })
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message })
    }
    return res.status(500).json({ mensaje: 'Error al crear el pedido', error: error.message })
  }
}

// GET /pedidos/mis-pedidos - Historial del cliente autenticado
const obtenerMisPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario._id }).sort({ fecha: -1, createdAt: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener tus pedidos', error: error.message })
  }
}

// GET /pedidos - Listar todos los pedidos (admin)
const obtenerTodosLosPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email rol')
      .sort({ fecha: -1, createdAt: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar los pedidos', error: error.message })
  }
}

// PUT /pedidos/:id/estado - Cambiar estado del pedido (admin)
const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({
        mensaje: `Estado no válido. Estados permitidos: ${ESTADOS_VALIDOS.join(', ')}`
      })
    }

    const pedido = await Pedido.findById(id)
    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    pedido.estado = estado
    await pedido.save()

    return res.status(200).json(pedido)
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ mensaje: 'ID de pedido inválido' })
    }
    return res.status(500).json({ mensaje: 'Error al actualizar el estado del pedido', error: error.message })
  }
}

module.exports = {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
}