const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

// Modelo de Usuario

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El correo es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/\S+@\S+\.\S+/, 'El correo no es válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
    select: false
  },
  rol: {
    type: String,
    enum: ['cliente', 'admin'],
    default: 'cliente'
  }
}, {
  timestamps: true
})

// Encriptar la contraseña antes de guardar el usuario
usuarioSchema.pre('save', async function() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

// Comparar contraseñas
usuarioSchema.methods.compararPassword = function(passwordEscrita) {
  return bcrypt.compare(passwordEscrita, this.password)
}

const Usuario = mongoose.model('Usuario', usuarioSchema)
module.exports = Usuario