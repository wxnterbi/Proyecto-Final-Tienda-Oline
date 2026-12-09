// Utilidades del carrito (compartidas por catálogo y detalle)
// El carrito se guarda en localStorage para que se conserve al recargar.

const CLAVE_CARRITO = 'carrito'

function obtenerCarrito() {
    const carrito = localStorage.getItem(CLAVE_CARRITO)
    return carrito ? JSON.parse(carrito) : []
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
}

function agregarAlCarrito(producto, cantidad) {
    const carrito = obtenerCarrito()
    const indice = carrito.findIndex(item => item.producto === producto._id)

    if (indice !== -1) {
        carrito[indice].cantidad += cantidad
    } else {
        carrito.push({
            producto: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: cantidad
        })
    }

    guardarCarrito(carrito)
    actualizarContadorCarrito()
}

function totalItemsCarrito() {
    const carrito = obtenerCarrito()
    return carrito.reduce((total, item) => total + item.cantidad, 0)
}

function actualizarContadorCarrito() {
    const contador = document.getElementById('contadorCarrito')
    if (contador) {
        contador.textContent = totalItemsCarrito()
    }
}

// Mostrar/ocultar enlaces según la sesión
function configurarNavegacion() {
    const token = localStorage.getItem('token')
    const usuarioGuardado = localStorage.getItem('usuario')
    const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null

    const linkLogin = document.getElementById('linkLogin')
    const btnSalir = document.getElementById('btnSalir')
    const linkPedidos = document.getElementById('linkPedidos')
    const linkAdmin = document.getElementById('linkAdmin')

    if (token && usuario) {
        if (linkLogin) linkLogin.classList.add('oculto')
        if (btnSalir) btnSalir.classList.remove('oculto')

        if (usuario.rol === 'admin') {
            if (linkAdmin) linkAdmin.classList.remove('oculto')
        } else {
            if (linkPedidos) linkPedidos.classList.remove('oculto')
        }
    } else {
        if (linkLogin) linkLogin.classList.remove('oculto')
        if (btnSalir) btnSalir.classList.add('oculto')
        if (linkPedidos) linkPedidos.classList.add('oculto')
        if (linkAdmin) linkAdmin.classList.add('oculto')
    }

    if (btnSalir) {
        btnSalir.addEventListener('click', () => {
            localStorage.removeItem('token')
            localStorage.removeItem('usuario')
            window.location.href = 'login.html'
        })
    }

    actualizarContadorCarrito()
}

// Resolver la URL de la imagen del producto
function obtenerUrlImagen(imagen) {
    if (!imagen) return ''
    if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
        return imagen
    }
    return `http://localhost:3000/${imagen}`
}

function formatearPrecio(precio) {
    return Number(precio).toLocaleString('es-DO', {
        style: 'currency',
        currency: 'DOP'
    })
}
