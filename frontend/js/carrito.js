// Utilidades del carrito y lógica de la pantalla de carrito
// El carrito se guarda en localStorage para que se conserve al recargar.

const CLAVE_CARRITO = 'carrito'
const API_PEDIDOS = 'http://localhost:3000/pedidos'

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

function escaparTexto(texto) {
    const div = document.createElement('div')
    div.textContent = texto
    return div.innerHTML
}

function actualizarCantidadItem(idProducto, nuevaCantidad) {
    const cantidad = parseInt(nuevaCantidad, 10)
    const carrito = obtenerCarrito()
    const indice = carrito.findIndex(item => String(item.producto) === String(idProducto))

    if (indice === -1) return

    if (isNaN(cantidad) || cantidad < 1) {
        carrito.splice(indice, 1)
    } else {
        carrito[indice].cantidad = cantidad
    }

    guardarCarrito(carrito)
    actualizarContadorCarrito()
    renderizarCarrito()
}

function quitarDelCarrito(idProducto) {
    const carrito = obtenerCarrito().filter(item => String(item.producto) !== String(idProducto))
    guardarCarrito(carrito)
    actualizarContadorCarrito()
    renderizarCarrito()
}

function renderizarCarrito() {
    const listaCarrito = document.getElementById('listaCarrito')
    const carritoVacio = document.getElementById('carritoVacio')
    const carritoContenido = document.getElementById('carritoContenido')
    const totalUnidadesEl = document.getElementById('totalUnidades')
    const totalCarritoEl = document.getElementById('totalCarrito')

    if (!listaCarrito || !carritoVacio || !carritoContenido) return

    const carrito = obtenerCarrito()

    if (carrito.length === 0) {
        carritoContenido.classList.add('oculto')
        carritoVacio.classList.remove('oculto')
        return
    }

    carritoVacio.classList.add('oculto')
    carritoContenido.classList.remove('oculto')

    let totalUnidades = 0
    let totalMonto = 0

    listaCarrito.innerHTML = carrito.map(item => {
        const subtotal = Number(item.precio) * Number(item.cantidad)
        totalUnidades += Number(item.cantidad)
        totalMonto += subtotal
        const imagen = obtenerUrlImagen(item.imagen)
        const nombreSeguro = escaparTexto(item.nombre)

        return `
            <article class="item-carrito">
                <div class="item-imagen">
                    ${imagen
                        ? `<img src="${imagen}" alt="${nombreSeguro}" onerror="this.style.display='none'">`
                        : `<span style="color:#9aa8ba; font-size:12px;">Sin foto</span>`
                    }
                </div>
                <div class="item-info">
                    <h2 class="item-nombre">${nombreSeguro}</h2>
                    <p class="item-precio-unit">Precio unitario: ${formatearPrecio(item.precio)}</p>
                </div>
                <div class="item-controles">
                    <label for="cant-${item.producto}">Cant.:</label>
                    <input
                        id="cant-${item.producto}"
                        type="number"
                        min="1"
                        class="input-cantidad"
                        data-id-cantidad="${item.producto}"
                        value="${item.cantidad}"
                    >
                    <button
                        type="button"
                        class="btn-quitar"
                        data-id-quitar="${item.producto}"
                    >
                        Quitar
                    </button>
                </div>
                <div class="item-subtotal">${formatearPrecio(subtotal)}</div>
            </article>
        `
    }).join('')

    if (totalUnidadesEl) totalUnidadesEl.textContent = totalUnidades
    if (totalCarritoEl) totalCarritoEl.textContent = formatearPrecio(totalMonto)

    listaCarrito.querySelectorAll('input[data-id-cantidad]').forEach(input => {
        input.addEventListener('change', (e) => {
            actualizarCantidadItem(e.target.dataset.idCantidad, e.target.value)
        })
    })

    listaCarrito.querySelectorAll('button[data-id-quitar]').forEach(boton => {
        boton.addEventListener('click', () => {
            quitarDelCarrito(boton.dataset.idQuitar)
        })
    })
}

async function realizarPedido() {
    const mensajeEl = document.getElementById('mensajeCarrito')
    const btnRealizar = document.getElementById('btnRealizarPedido')
    const token = localStorage.getItem('token')
    const carrito = obtenerCarrito()

    if (mensajeEl) {
        mensajeEl.textContent = ''
        mensajeEl.className = 'mensaje'
    }

    if (!token) {
        if (mensajeEl) {
            mensajeEl.innerHTML = 'Debes iniciar sesión para realizar un pedido. <a href="login.html">Ir a iniciar sesión</a>'
            mensajeEl.className = 'mensaje error'
        }
        return
    }

    if (carrito.length === 0) {
        if (mensajeEl) {
            mensajeEl.textContent = 'Tu carrito está vacío.'
            mensajeEl.className = 'mensaje error'
        }
        return
    }

    if (btnRealizar) btnRealizar.disabled = true
    if (mensajeEl) mensajeEl.textContent = 'Procesando tu pedido...'

    try {
        const respuesta = await fetch(API_PEDIDOS, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                items: carrito.map(item => ({
                    producto: item.producto,
                    cantidad: item.cantidad
                }))
            })
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo realizar el pedido')
        }

        guardarCarrito([])
        actualizarContadorCarrito()
        renderizarCarrito()

        if (mensajeEl) {
            mensajeEl.innerHTML = 'Pedido realizado con éxito. <a href="mis-pedidos.html">Ver mis pedidos</a>'
            mensajeEl.className = 'mensaje exito'
        }
    } catch (error) {
        if (mensajeEl) {
            mensajeEl.textContent = error.message
            mensajeEl.className = 'mensaje error'
        }
    } finally {
        if (btnRealizar) btnRealizar.disabled = false
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('listaCarrito')) {
        configurarNavegacion()
        renderizarCarrito()

        const btnRealizar = document.getElementById('btnRealizarPedido')
        if (btnRealizar) {
            btnRealizar.addEventListener('click', realizarPedido)
        }
    }
})
