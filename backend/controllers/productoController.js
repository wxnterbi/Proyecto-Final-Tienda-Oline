const Producto = require('../models/Producto')
const fs = require('fs')
const path = require('path')

// Obtener la ruta de imagen guardada (archivo subido o URL escrita)
const obtenerRutaImagen = (req) => {
  if (req.file) {
    return `uploads/${req.file.filename}`
  }
  if (req.body.imagen && req.body.imagen.trim() !== '') {
    return req.body.imagen.trim()
  }
  return null
}

// Escapar caracteres especiales en la búsqueda
const escaparRegex = (texto) => {
  return String(texto).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Listar productos (público) con búsqueda y filtro por categoría
const obtenerProductos = async (req, res) => {
  try {
    const { buscar, categoria } = req.query
    const filtro = {}

    if (buscar) {
      filtro.nombre = { $regex: escaparRegex(buscar), $options: 'i' }
    }

    if (categoria) {
      filtro.categoria = { $regex: `^${escaparRegex(categoria)}$`, $options: 'i' }
    }

    const productos = await Producto.find(filtro).sort({ createdAt: -1 })
    res.status(200).json(productos)
  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al obtener los productos',
      error: error.message
    })
  }
}

// Obtener un producto por ID (público)
const obtenerProductoPorId = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.status(200).json(producto)
  } catch (error) {
    res.status(400).json({
      mensaje: 'ID de producto no válido',
      error: error.message
    })
  }
}

// Crear un producto (solo admin)
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body
    const imagen = obtenerRutaImagen(req)

    if (!nombre || !descripcion || precio === undefined || !categoria || stock === undefined || !imagen) {
      // Si se subió un archivo pero faltan campos, eliminarlo
      if (req.file) {
        fs.unlink(path.join(__dirname, '..', 'uploads', req.file.filename), () => {})
      }
      return res.status(400).json({ mensaje: 'Todos los campos son obligatorios, incluida la imagen' })
    }

    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen
    })

    res.status(201).json({
      mensaje: 'Producto creado correctamente',
      producto
    })
  } catch (error) {
    if (req.file) {
      fs.unlink(path.join(__dirname, '..', 'uploads', req.file.filename), () => {})
    }
    res.status(400).json({
      mensaje: 'Error al crear el producto',
      error: error.message
    })
  }
}

// Actualizar un producto (solo admin)
const actualizarProducto = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)

    if (!producto) {
      if (req.file) {
        fs.unlink(path.join(__dirname, '..', 'uploads', req.file.filename), () => {})
      }
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const { nombre, descripcion, precio, categoria, stock } = req.body
    const nuevaImagen = obtenerRutaImagen(req)

    // Si se sube una imagen nueva y la anterior era un archivo local, borrar la anterior
    if (nuevaImagen && req.file && producto.imagen && producto.imagen.startsWith('uploads/')) {
      const rutaAnterior = path.join(__dirname, '..', producto.imagen)
      fs.unlink(rutaAnterior, () => {})
    }

    if (nombre !== undefined) producto.nombre = nombre
    if (descripcion !== undefined) producto.descripcion = descripcion
    if (precio !== undefined) producto.precio = precio
    if (categoria !== undefined) producto.categoria = categoria
    if (stock !== undefined) producto.stock = stock
    if (nuevaImagen) producto.imagen = nuevaImagen

    const productoActualizado = await producto.save()

    res.status(200).json({
      mensaje: 'Producto actualizado correctamente',
      producto: productoActualizado
    })
  } catch (error) {
    if (req.file) {
      fs.unlink(path.join(__dirname, '..', 'uploads', req.file.filename), () => {})
    }
    res.status(400).json({
      mensaje: 'Error al actualizar el producto',
      error: error.message
    })
  }
}

// Eliminar un producto (solo admin)
const eliminarProducto = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    // Borrar la imagen local si existe
    if (producto.imagen && producto.imagen.startsWith('uploads/')) {
      const rutaImagen = path.join(__dirname, '..', producto.imagen)
      fs.unlink(rutaImagen, () => {})
    }

    await producto.deleteOne()

    res.status(200).json({ mensaje: 'Producto eliminado correctamente' })
  } catch (error) {
    res.status(400).json({
      mensaje: 'Error al eliminar el producto',
      error: error.message
    })
  }
}

module.exports = {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto
}