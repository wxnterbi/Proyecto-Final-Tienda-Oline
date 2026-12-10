// Lógica de la pantalla de detalle de producto
const API_PRODUCTOS = 'http://localhost:3000/productos'

const mensaje = document.getElementById('mensaje')
const detalle = document.getElementById('detalleProducto')
const imagenProducto = document.getElementById('imagenProducto')
const categoriaProducto = document.getElementById('categoriaProducto')
const nombreProducto = document.getElementById('nombreProducto')
const precioProducto = document.getElementById('precioProducto')
const descripcionProducto = document.getElementById('descripcionProducto')
const stockProducto = document.getElementById('stockProducto')
const cantidadInput = document.getElementById('cantidad')
const btnAgregar = document.getElementById('btnAgregar')
const mensajeAccion = document.getElementById('mensajeAccion')

let productoActual = null

// Obtener el ID del producto desde la URL
function obtenerIdProducto() {
    const params = new URLSearchParams(window.location.search)
    return params.get('id')
}

// Cargar el detalle del producto
async function cargarProducto() {
    const id = obtenerIdProducto()

    if (!id) {
        mensaje.textContent = 'No se especificó un producto.'
        mensaje.className = 'mensaje error'
        return
    }

    mensaje.textContent = 'Cargando producto...'
    mensaje.className = 'mensaje'

    try {
        const respuesta = await fetch(`${API_PRODUCTOS}/${id}`)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo cargar el producto')
        }

        productoActual = datos
        mostrarProducto(datos)
    } catch (error) {
        mensaje.textContent = error.message
        mensaje.className = 'mensaje error'
    }
}

// Mostrar la información del producto en la pantalla
function mostrarProducto(producto) {
    mensaje.textContent = ''
    detalle.classList.remove('oculto')

    const imagen = obtenerUrlImagen(producto.imagen)
    imagenProducto.src = imagen
    imagenProducto.alt = producto.nombre
    imagenProducto.onerror = () => {
        imagenProducto.style.display = 'none'
        imagenProducto.parentElement.innerHTML = '<span style="color:#9aa8ba; font-size:14px;">Sin imagen</span>'
    }

    categoriaProducto.textContent = producto.categoria
    nombreProducto.textContent = producto.nombre
    precioProducto.textContent = formatearPrecio(producto.precio)
    descripcionProducto.textContent = producto.descripcion

    if (producto.stock <= 0) {
        stockProducto.textContent = 'Agotado'
        stockProducto.className = 'stock agotado'
        btnAgregar.disabled = true
        cantidadInput.disabled = true
    } else {
        stockProducto.textContent = `Stock disponible: ${producto.stock} unidad(es)`
        stockProducto.className = 'stock disponible'
        cantidadInput.max = producto.stock
        btnAgregar.disabled = false
        cantidadInput.disabled = false
    }

    document.title = `${producto.nombre} - Tienda en línea`
}

// Agregar el producto al carrito
btnAgregar.addEventListener('click', () => {
    if (!productoActual) return

    const cantidad = parseInt(cantidadInput.value, 10)

    if (isNaN(cantidad) || cantidad < 1) {
        mensajeAccion.textContent = 'Ingresa una cantidad válida.'
        mensajeAccion.className = 'mensaje-accion error'
        return
    }

    if (cantidad > productoActual.stock) {
        mensajeAccion.textContent = `Solo hay ${productoActual.stock} unidad(es) disponible(s).`
        mensajeAccion.className = 'mensaje-accion error'
        return
    }

    // Verificar que no se pase del stock sumando lo que ya hay en el carrito
    const carrito = obtenerCarrito()
    const item = carrito.find(p => p.producto === productoActual._id)
    const cantidadActual = item ? item.cantidad : 0

    if (cantidadActual + cantidad > productoActual.stock) {
        const disponible = productoActual.stock - cantidadActual
        mensajeAccion.textContent = disponible > 0
            ? `Ya tienes ${cantidadActual} en el carrito. Solo puedes agregar ${disponible} más.`
            : 'Ya tienes la cantidad máxima disponible en el carrito.'
        mensajeAccion.className = 'mensaje-accion error'
        return
    }

    agregarAlCarrito(productoActual, cantidad)
    mensajeAccion.textContent = `"${productoActual.nombre}" se agregó al carrito.`
    mensajeAccion.className = 'mensaje-accion'
    cantidadInput.value = 1
})

// Inicializar
configurarNavegacion()
cargarProducto()
