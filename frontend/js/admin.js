// Obtener los datos del usuario
const token = localStorage.getItem('token')
const usuarioGuardado = localStorage.getItem('usuario')

// URL de la API de productos
const API_PRODUCTOS = 'http://localhost:3000/productos'
const API_USUARIOS = 'http://localhost:3000/auth/admin/usuarios'
const API_PEDIDOS = 'http://localhost:3000/pedidos'

// Verificar si el token y el usuario están presentes
if (!token || !usuarioGuardado) {
    alert('No tienes permisos para acceder a esta página. Por favor, inicia sesión.')
    window.location.href = 'login.html'
} else {
    const usuario = JSON.parse(usuarioGuardado)

    // Verificar si el usuario es administrador
    if (usuario.rol !== 'admin') {
        alert('No tienes permisos para acceder a esta página.')
        window.location.href = 'catalogo.html'
    }
}

// Cerrar sesión
const btnSalir = document.getElementById('btnSalir')

if (btnSalir) {
    btnSalir.addEventListener('click', () => {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        window.location.href = 'login.html'
    })
}

// Formulario para agregar productos
const formularioProducto = document.getElementById('formularioProducto')
const mensajeProducto = document.getElementById('mensajeProducto')
const cuerpoTablaProductos = document.getElementById('cuerpoTablaProductos')
const cuerpoTablaUsuarios = document.getElementById('cuerpoTablaUsuarios')
const cuerpoTablaPedidos = document.getElementById('cuerpoTablaPedidos')

// Cargar productos
async function cargarProductos() {
    try {
        const respuesta = await fetch(API_PRODUCTOS)
        const productos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(productos.mensaje || 'Error al cargar los productos')
        }

        mostrarProductos(productos)
    } catch (error) {
        mensajeProducto.textContent = error.message
    }
}

// Mostrar productos en la tabla
function mostrarProductos(productos) {
    cuerpoTablaProductos.innerHTML = ''

    // Mostrar cantidad total de productos
    document.getElementById('totalProductos').textContent = productos.length

    if (productos.length === 0) {
        cuerpoTablaProductos.innerHTML = '<tr><td colspan="6">No hay productos disponibles.</td></tr>'
        return
    }

    productos.forEach(producto => {
        const fila = document.createElement('tr')

        const imagen = obtenerUrlImagen(producto.imagen)

        fila.innerHTML = `
            <td>
                ${imagen
                    ? `<img src="${imagen}" alt="${escaparHTML(producto.nombre)}" width="60">`
                    : 'Sin imagen'
                }
            </td>
            <td>${escaparHTML(producto.nombre)}</td>
            <td>${escaparHTML(producto.descripcion)}</td>
            <td>${formatearPrecio(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td>
                <button type="button" class="btn-editar" data-id="${producto._id}">
                    Editar
                </button>
                <button type="button" class="btn-eliminar" data-id="${producto._id}">
                    Eliminar
                </button>
            </td>
        `

        cuerpoTablaProductos.appendChild(fila)
    })

    // Conectar los botones de editar
    cuerpoTablaProductos.querySelectorAll('.btn-editar').forEach(boton => {
        boton.addEventListener('click', () => {
            editarProducto(boton.dataset.id)
        })
    })

    // Conectar los botones de eliminar
    cuerpoTablaProductos.querySelectorAll('.btn-eliminar').forEach(boton => {
        boton.addEventListener('click', () => {
            eliminarProducto(boton.dataset.id)
        })
    })
}

// Obtener la URL de la imagen
function obtenerUrlImagen(imagen) {
    if (!imagen) return ''

    if (imagen.startsWith('http')) {
        return imagen
    }

    return `http://localhost:3000/${imagen}`
}

// Escapar texto
function escaparHTML(texto) {
    const div = document.createElement('div')
    div.textContent = texto || ''
    return div.innerHTML
}

// Formatear precio
function formatearPrecio(precio) {
    return `RD$ ${Number(precio).toLocaleString('es-DO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`
}

// Agregar o actualizar producto
formularioProducto.addEventListener('submit', async (e) => {
    e.preventDefault()

    const datos = new FormData(formularioProducto)
    const id = formularioProducto.dataset.id

    if (id) {
        await actualizarProducto(id, datos)
    } else {
        try {
            const respuesta = await fetch(API_PRODUCTOS, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: datos
            })

            const resultado = await respuesta.json()

            if (!respuesta.ok) {
                throw new Error(resultado.mensaje || 'Error al agregar el producto')
            }

            mensajeProducto.textContent = resultado.mensaje
            formularioProducto.reset()

            cargarProductos()
        } catch (error) {
            mensajeProducto.textContent = error.message
        }
    }
})

// Editar producto
async function editarProducto(id) {
    try {
        const respuesta = await fetch(`${API_PRODUCTOS}/${id}`)
        const producto = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(producto.mensaje || 'Error al obtener el producto')
        }

        document.getElementById('nombreProducto').value = producto.nombre
        document.getElementById('categoriaProducto').value = producto.categoria
        document.getElementById('precioProducto').value = producto.precio
        document.getElementById('descripcionProducto').value = producto.descripcion
        document.getElementById('stockProducto').value = producto.stock

        formularioProducto.dataset.id = producto._id

        mensajeProducto.textContent = 'Modifica los datos y vuelve a guardar el producto.'

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        })
    } catch (error) {
        alert(error.message)
    }
}

// Actualizar producto
async function actualizarProducto(id, datos) {
    try {
        const respuesta = await fetch(`${API_PRODUCTOS}/${id}`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: datos
        })

        const resultado = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al actualizar el producto')
        }

        mensajeProducto.textContent = resultado.mensaje
        formularioProducto.reset()
        delete formularioProducto.dataset.id

        cargarProductos()
    } catch (error) {
        mensajeProducto.textContent = error.message
    }
}

// Eliminar producto
async function eliminarProducto(id) {
    const confirmar = confirm('¿Estás seguro de que deseas eliminar este producto?')

    if (!confirmar) return

    try {
        const respuesta = await fetch(`${API_PRODUCTOS}/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const resultado = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al eliminar el producto')
        }

        mensajeProducto.textContent = resultado.mensaje
        cargarProductos()
    } catch (error) {
        mensajeProducto.textContent = error.message
    }
}

// Cargar usuarios
async function cargarUsuarios() {
    try {
        const respuesta = await fetch(API_USUARIOS, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const usuarios = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(usuarios.mensaje || 'Error al cargar los usuarios')
        }

        document.getElementById('totalUsuarios').textContent = usuarios.length

        // Mostrar usuarios en la tabla
        cuerpoTablaUsuarios.innerHTML = ''

        if (usuarios.length === 0) {
            cuerpoTablaUsuarios.innerHTML = '<tr><td colspan="3">No hay usuarios registrados.</td></tr>'
            return
        }

        usuarios.forEach(usuario => {
            const fila = document.createElement('tr')
            fila.innerHTML = `
                <td>${escaparHTML(usuario.nombre)}</td>
                <td>${escaparHTML(usuario.email)}</td>
                <td>${escaparHTML(usuario.rol)}</td>
            `
            cuerpoTablaUsuarios.appendChild(fila)
        })

    } catch (error) {
        console.log(error.message)
    }
}

// Cargar pedidos
async function cargarPedidos() {
    try {
        const respuesta = await fetch(API_PEDIDOS, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const pedidos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(pedidos.mensaje || 'Error al cargar los pedidos')
        }

        mostrarPedidos(pedidos)

    } catch (error) {
        console.log(error.message)
        cuerpoTablaPedidos.innerHTML = `
            <tr>
                <td colspan="6">Error al cargar los pedidos.</td>
            </tr>
        `
    }
}

// Mostrar pedidos en la tabla
function mostrarPedidos(pedidos) {
    cuerpoTablaPedidos.innerHTML = ''

    document.getElementById('totalPedidos').textContent = pedidos.length

    if (pedidos.length === 0) {
        cuerpoTablaPedidos.innerHTML = `
            <tr>
                <td colspan="6">No hay pedidos registrados.</td>
            </tr>
        `
        return
    }

    pedidos.forEach(pedido => {
        const fila = document.createElement('tr')

        const nombreCliente = pedido.usuario
            ? pedido.usuario.nombre
            : 'Usuario no disponible'

        const productos = pedido.items.map(item => {
            return `${escaparHTML(item.nombre)} (x${item.cantidad})`
        }).join('<br>')

        const fecha = pedido.fecha
            ? new Date(pedido.fecha).toLocaleDateString('es-DO')
            : 'No disponible'

        fila.innerHTML = `
            <td>${escaparHTML(nombreCliente)}</td>
            <td>${productos}</td>
            <td>${formatearPrecio(pedido.total)}</td>
            <td>${fecha}</td>
            <td>${escaparHTML(pedido.estado)}</td>
            <td>
                <select class="estado-pedido" data-id="${pedido._id}">
                    <option value="pendiente" ${pedido.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="enviado" ${pedido.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
                    <option value="entregado" ${pedido.estado === 'entregado' ? 'selected' : ''}>Entregado</option>
                </select>

                <button type="button" class="btn-actualizar-estado" data-id="${pedido._id}">
                    Actualizar
                </button>
            </td>
        `

        cuerpoTablaPedidos.appendChild(fila)
    })

    // Conectar botones para actualizar estados
    cuerpoTablaPedidos.querySelectorAll('.btn-actualizar-estado').forEach(boton => {
        boton.addEventListener('click', () => {
            const id = boton.dataset.id
            const select = cuerpoTablaPedidos.querySelector(
                `.estado-pedido[data-id="${id}"]`
            )

            actualizarEstadoPedido(id, select.value)
        })
    })
}

// Actualizar estado de un pedido
async function actualizarEstadoPedido(id, estado) {
    try {
        const respuesta = await fetch(`${API_PEDIDOS}/${id}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ estado })
        })

        const resultado = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al actualizar el pedido')
        }

        alert('Estado del pedido actualizado correctamente.')

        cargarPedidos()

    } catch (error) {
        alert(error.message)
    }
}

// Cargar productos al entrar
cargarProductos()

// Cargar usuarios al entrar
cargarUsuarios()

// Cargar pedidos al entrar
cargarPedidos()