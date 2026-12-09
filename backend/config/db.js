const mongoose = require('mongoose')

// Conectar a MongoDB
const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conexión a la base de datos establecida')
  } catch (error) {
    console.error('Error al conectar a la base de datos:', error.message)
    process.exit(1)
  }
}

module.exports = conectarDB