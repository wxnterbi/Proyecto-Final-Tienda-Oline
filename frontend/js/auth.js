// URL del backend
const API_URL = 'http://localhost:3000/auth'

// Formulario de registro
const formularioRegistro = document.getElementById('FormularioRegistro')

if (formularioRegistro) {
    formularioRegistro.addEventListener('submit', async (e) => {
        e.preventDefault()

        const nombre = document.getElementById('nombre').value.trim()
        const email = document.getElementById('email').value.trim()
        const password = document.getElementById('password').value
        const mensaje = document.getElementById('mensaje')

        try {
            const respuesta = await fetch(`${API_URL}/registro`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nombre, email, password })
            })

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                throw new Error(datos.mensaje || 'Error al registrar el usuario')
            }

            mensaje.textContent = datos.mensaje || 'Usuario registrado correctamente'
            mensaje.style.color = 'green'

            formularioRegistro.reset()

            setTimeout(() => {
                window.location.href = 'login.html'
            }, 1500)

        } catch (error) {
            mensaje.textContent = error.message
            mensaje.style.color = 'red'
        }
    })
}

// Formulario de inicio de sesión
const formularioLogin = document.getElementById('formularioLogin')

if (formularioLogin) {
    formularioLogin.addEventListener('submit', async (e) => {
        e.preventDefault()

        const email = document.getElementById('email').value.trim()
        const password = document.getElementById('password').value
        const mensaje = document.getElementById('mensaje')

        try {
            const respuesta = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                throw new Error(datos.mensaje || 'Error al iniciar sesión')
            }

            // Guardar el token y los datos del usuario
            localStorage.setItem('token', datos.token)

            const usuario = datos.usuario || {
                _id: datos._id,
                nombre: datos.nombre,
                email: datos.email,
                rol: datos.rol
            }

            localStorage.setItem('usuario', JSON.stringify(usuario))

            mensaje.textContent = datos.mensaje || 'Inicio de sesión correcto'
            mensaje.style.color = 'green'

            // Redirigir según el rol
            setTimeout(() => {
                if (usuario.rol === 'admin') {
                    window.location.href = 'admin.html'
                } else {
                    window.location.href = 'catalogo.html'
                }
            }, 1500)

        } catch (error) {
            mensaje.textContent = error.message
            mensaje.style.color = 'red'
        }
    })
}