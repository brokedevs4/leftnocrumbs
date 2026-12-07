import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const url = import.meta.env.VITE_SOCKET_URL || ''
    const instance = io(url, { transports:['websocket','polling'], autoConnect:Boolean(url) })
    instance.on('connect', () => setConnected(true))
    instance.on('disconnect', () => setConnected(false))
    setSocket(instance)
    return () => instance.disconnect()
  }, [])

  return <SocketContext.Provider value={{ socket, connected }}>{children}</SocketContext.Provider>
}

export const useSocket = () => useContext(SocketContext)
