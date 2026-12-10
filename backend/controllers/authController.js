const Usuario = require('../models/Usuario')
const jwt = require('jsonwebtoken')

// Registrar usuario
const registrarUsuario = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    // Validar campos
    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Todos los campos son requeridos' })
    }

    // Verificar si el correo ya existe
    const usuarioExiste = await Usuario.findOne({ email: email.toLowerCase().trim() })

    if (usuarioExiste) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado' })
    }

    // Crear usuario
    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password
    })

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol
      }
    })

  } catch (error) {
    res.status(400).json({
      mensaje: 'Error al registrar el usuario',
      error: error.message
    })
  }
}

// Iniciar sesión
const iniciarSesion = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validar campos
    if (!email || !password) {
      return res.status(400).json({ mensaje: 'El correo y la contraseña son obligatorios' })
    }

    // Buscar usuario 
    const usuario = await Usuario.findOne({
      email: email.toLowerCase().trim()
    }).select('+password')

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' })
    }

    // Comparar contraseña
    const passwordCorrecta = await usuario.compararPassword(password)

    if (!passwordCorrecta) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' })
    }

    // Generar token
    const token = jwt.sign(
      { id: usuario._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.status(200).json({
      mensaje: 'Login Exitoso',
      token,
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    })

  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al iniciar sesión',
      error: error.message
    })
  }
}

 // Consultar el perfil del usuario
const obtenerPerfil = async (req, res) => {
  res.status(200).json({
    usuario: {
      _id: req.usuario._id,
      nombre: req.usuario.nombre,
      email: req.usuario.email,
      rol: req.usuario.rol
    }
  })
}

// Obtener todos los usuarios
const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('-password')

    res.status(200).json(usuarios)

  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al obtener los usuarios',
      error: error.message
    })
  }
}

module.exports = { registrarUsuario, iniciarSesion, obtenerPerfil, obtenerUsuarios }