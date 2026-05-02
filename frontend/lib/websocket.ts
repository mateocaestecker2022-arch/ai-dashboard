type Handler = (data: Record<string, unknown>) => void

let socket: WebSocket | null = null
const handlers: Set<Handler> = new Set()

export function connectWS() {
  if (socket?.readyState === WebSocket.OPEN) return

  socket = new WebSocket(process.env.NEXT_PUBLIC_WS_URL!)

  socket.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data)
      handlers.forEach((h) => h(data))
    } catch {}
  }

  socket.onclose = () => {
    setTimeout(connectWS, 3000) // reconnect auto
  }
}

export function onEvent(handler: Handler) {
  handlers.add(handler)
  return () => handlers.delete(handler)
}
