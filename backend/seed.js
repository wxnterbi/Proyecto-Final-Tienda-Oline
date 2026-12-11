require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

// Productos de prueba
const productos = [
  {
    nombre: 'Mouse inalámbrico',
    descripcion: 'Mouse óptico inalámbrico con 6 botones y receptor USB. Ideal para oficina y estudio.',
    precio: 850,
    categoria: 'accesorios',
    stock: 20,
    imagen: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80'
  },
  {
    nombre: 'Teclado mecánico',
    descripcion: 'Teclado mecánico con iluminación RGB y switches de respuesta rápida.',
    precio: 2200,
    categoria: 'accesorios',
    stock: 15,
    imagen: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80'
  },
  {
    nombre: 'Monitor LED 24"',
    descripcion: 'Monitor LED Full HD de 24 pulgadas con entrada HDMI y VGA.',
    precio: 9500,
    categoria: 'monitores',
    stock: 8,
    imagen: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80'
  },
  {
    nombre: 'Audífonos Bluetooth',
    descripcion: 'Audífonos inalámbricos con cancelación de ruido y batería de larga duración.',
    precio: 1800,
    categoria: 'audio',
    stock: 25,
    imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
  },
  {
    nombre: 'Laptop 14 pulgadas',
    descripcion: 'Laptop con 8 GB de RAM, 256 GB SSD y pantalla Full HD de 14 pulgadas.',
    precio: 32000,
    categoria: 'computadoras',
    stock: 5,
    imagen: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'
  },
  {
    nombre: 'Silla ergonómica',
    descripcion: 'Silla de oficina con soporte lumbar ajustable y base giratoria.',
    precio: 7500,
    categoria: 'mobiliario',
    stock: 10,
    imagen: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=600&q=80'
  }
]

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable MONGODB_URI en el archivo .env')
    }

    await mongoose.connect(process.env.MONGODB_URI)

    // Borrar datos anteriores
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    const usuarios = [
      {
        nombre: 'Administrador',
        email: 'admin@tienda.com',
        password: await bcrypt.hash('admin123', 10),
        rol: 'admin'
      },
      {
        nombre: 'Cliente Prueba',
        email: 'cliente@tienda.com',
        password: await bcrypt.hash('cliente123', 10),
        rol: 'cliente'
      }
    ]

    await Usuario.insertMany(usuarios)

    console.log(`Datos de prueba creados: ${productos.length} productos, ${usuarios.length} usuarios.`)
    console.log('Admin:   admin@tienda.com / admin123')
    console.log('Cliente: cliente@tienda.com / cliente123')
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()
