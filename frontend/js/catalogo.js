// Lógica de la pantalla de catálogo
const API_PRODUCTOS = 'http://localhost:3000/productos'

const listaProductos = document.getElementById('listaProductos')
const mensaje = document.getElementById('mensaje')
const inputBuscar = document.getElementById('buscar')
const selectCategoria = document.getElementById('filtroCategoria')
const btnBuscar = document.getElementById('btnBuscar')
const btnLimpiar = document.getElementById('btnLimpiar')

// Cargar productos desde la API (con búsqueda y filtro opcionales)
async function cargarProductos() {
    mensaje.textContent = 'Cargando productos...'
    mensaje.className = 'mensaje'
    listaProductos.innerHTML = ''

    const buscar = inputBuscar.value.trim()
    const categoria = selectCategoria.value

    const params = new URLSearchParams()
    if (buscar) params.append('buscar', buscar)
    if (categoria) params.append('categoria', categoria)

    const url = params.toString() ? `${API_PRODUCTOS}?${params.toString()}` : API_PRODUCTOS

    try {
        const respuesta = await fetch(url)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al cargar los productos')
        }

        // Llenar el filtro de categorías (solo la primera vez, sin filtro aplicado)
        if (selectCategoria.options.length === 1 && !buscar && !categoria) {
            cargarCategorias(datos)
        }

        mostrarProductos(datos)
    } catch (error) {
        mensaje.textContent = error.message
        mensaje.className = 'mensaje error'
    }
}

// Llenar el select de categorías con las categorías existentes
function cargarCategorias(productos) {
    const categorias = [...new Set(productos.map(p => p.categoria))].sort()

    categorias.forEach(cat => {
        const opcion = document.createElement('option')
        opcion.value = cat
        opcion.textContent = cat
        selectCategoria.appendChild(opcion)
    })
}

// Guardamos los productos cargados para usarlos al agregar al carrito
let productosCargados = []

// Mostrar las tarjetas de productos
function mostrarProductos(productos) {
    productosCargados = productos

    if (productos.length === 0) {
        mensaje.textContent = 'No se encontraron productos.'
        listaProductos.innerHTML = ''
        return
    }

    mensaje.textContent = `${productos.length} producto(s) encontrado(s).`

    listaProductos.innerHTML = productos.map(producto => {
        const agotado = producto.stock <= 0
        const imagen = obtenerUrlImagen(producto.imagen)
        const nombreSeguro = escaparHTML(producto.nombre)
        const categoriaSegura = escaparHTML(producto.categoria)

        return `
            <article class="tarjeta">
                <div class="tarjeta-imagen">
                    ${imagen
                        ? `<img src="${imagen}" alt="${nombreSeguro}" onerror="this.style.display='none'; this.parentElement.innerHTML='<span class=\\'sin-foto\\'>Sin imagen</span>'">`
                        : `<span class="sin-foto">Sin imagen</span>`
                    }
                </div>
                <div class="tarjeta-cuerpo">
                    <p class="tarjeta-categoria">${categoriaSegura}</p>
                    <h2 class="tarjeta-nombre">${nombreSeguro}</h2>
                    <p class="tarjeta-precio">${formatearPrecio(producto.precio)}</p>
                    <p class="tarjeta-stock ${agotado ? 'agotado' : ''}">
                        ${agotado ? 'Agotado' : `Stock disponible: ${producto.stock}`}
                    </p>
                    <div class="tarjeta-acciones">
                        <a class="btn-secundario" href="producto.html?id=${producto._id}">Ver detalle</a>
                        <button
                            class="btn-primario"
                            ${agotado ? 'disabled' : ''}
                            data-id="${producto._id}"
                        >
                            ${agotado ? 'Sin stock' : 'Agregar al carrito'}
                        </button>
                    </div>
                </div>
            </article>
        `
    }).join('')

    // Conectar los botones de "Agregar al carrito"
    listaProductos.querySelectorAll('button[data-id]').forEach(boton => {
        boton.addEventListener('click', () => {
            const producto = productosCargados.find(p => p._id === boton.dataset.id)
            if (producto) {
                agregarDesdeCatalogo(producto)
            }
        })
    })
}

// Escapar texto para evitar problemas al insertarlo en HTML
function escaparHTML(texto) {
    const div = document.createElement('div')
    div.textContent = texto
    return div.innerHTML
}

// Agregar un producto al carrito desde la tarjeta
function agregarDesdeCatalogo(producto) {
    const carrito = obtenerCarrito()
    const item = carrito.find(p => p.producto === producto._id)
    const cantidadActual = item ? item.cantidad : 0

    if (cantidadActual >= producto.stock) {
        mensaje.textContent = 'Ya agregaste la cantidad máxima disponible de este producto.'
        mensaje.className = 'mensaje error'
        return
    }

    agregarAlCarrito(producto, 1)
    mensaje.textContent = `"${producto.nombre}" se agregó al carrito.`
    mensaje.className = 'mensaje'
}

// Eventos
btnBuscar.addEventListener('click', cargarProductos)

btnLimpiar.addEventListener('click', () => {
    inputBuscar.value = ''
    selectCategoria.value = ''
    cargarProductos()
})

inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        cargarProductos()
    }
})

selectCategoria.addEventListener('change', cargarProductos)

// Inicializar
configurarNavegacion()
cargarProductos()
