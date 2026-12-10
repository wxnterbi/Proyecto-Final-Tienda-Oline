const API_MIS_PEDIDOS = 'http://localhost:3000/pedidos/mis-pedidos'

function formatearFechaPedido(fechaTexto) {
    if (!fechaTexto) return 'Fecha no disponible'
    const fecha = new Date(fechaTexto)
    if (isNaN(fecha.getTime())) return 'Fecha no disponible'
    return fecha.toLocaleString('es-DO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    })
}

function escaparTextoPedido(texto) {
    const div = document.createElement('div')
    div.textContent = texto || ''
    return div.innerHTML
}

async function cargarMisPedidos() {
    const token = localStorage.getItem('token')
    const mensajeEl = document.getElementById('mensajePedidos')
    const listaEl = document.getElementById('listaPedidos')
    const sinPedidosEl = document.getElementById('sinPedidos')

    if (!token) {
        window.location.href = 'login.html'
        return
    }

    if (mensajeEl) {
        mensajeEl.textContent = 'Cargando tus pedidos...'
        mensajeEl.className = 'mensaje'
    }

    try {
        const respuesta = await fetch(API_MIS_PEDIDOS, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })

        const datos = await respuesta.json()

        if (respuesta.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('usuario')
            window.location.href = 'login.html'
            return
        }

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudieron cargar tus pedidos')
        }

        const pedidos = Array.isArray(datos) ? datos : []

        if (pedidos.length === 0) {
            if (mensajeEl) mensajeEl.textContent = ''
            if (listaEl) listaEl.innerHTML = ''
            if (sinPedidosEl) sinPedidosEl.classList.remove('oculto')
            return
        }

        if (sinPedidosEl) sinPedidosEl.classList.add('oculto')
        if (mensajeEl) mensajeEl.textContent = `Total de pedidos: ${pedidos.length}`

        if (listaEl) {
            listaEl.innerHTML = pedidos.map(pedido => {
                const estado = ['pendiente', 'enviado', 'entregado'].includes(pedido.estado)
                    ? pedido.estado
                    : 'pendiente'
                const fechaFormateada = formatearFechaPedido(pedido.fecha || pedido.createdAt)
                const itemsHTML = (pedido.items || []).map(item => {
                    const subtotal = Number(item.precio) * Number(item.cantidad)
                    return `
                        <li class="pedido-item">
                            <span>${escaparTextoPedido(item.nombre)} × ${item.cantidad} (${formatearPrecio(item.precio)} c/u)</span>
                            <span>${formatearPrecio(subtotal)}</span>
                        </li>
                    `
                }).join('')

                return `
                    <article class="tarjeta-pedido">
                        <div class="pedido-encabezado">
                            <div>
                                <div class="pedido-id">Pedido #${escaparTextoPedido(String(pedido._id).slice(-6).toUpperCase())}</div>
                                <div class="pedido-fecha">Fecha: ${fechaFormateada}</div>
                            </div>
                            <span class="badge-estado ${estado}">${escaparTextoPedido(estado)}</span>
                        </div>
                        <ul class="pedido-items">
                            ${itemsHTML}
                        </ul>
                        <div class="pedido-pie">
                            Total: ${formatearPrecio(pedido.total)}
                        </div>
                    </article>
                `
            }).join('')
        }
    } catch (error) {
        if (mensajeEl) {
            mensajeEl.textContent = error.message
            mensajeEl.className = 'mensaje error'
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    configurarNavegacion()
    cargarMisPedidos()
})