const API = location.hostname === 'localhost'
  ? 'http://localhost:5173'
  : 'https://city-chats-api.metalogrom.com'

async function get(path) {
  const res = await fetch(API + path)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? res.statusText)
  }
  return res.json()
}

export const searchCities = (q) => get(`/cities?q=${encodeURIComponent(q)}`)
export const getCity = (name) => get(`/cities/${encodeURIComponent(name)}`)
export const getRooms = (name) => get(`/rooms/${encodeURIComponent(name)}`)
export const connectRoom = (city, room) => new WebSocket(`${API.replace(/^http/, 'ws')}/rooms/${encodeURIComponent(city)}/${encodeURIComponent(room)}/ws`)
