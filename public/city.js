import { getCity, getRooms } from './api.js'
import { chatView } from './chat.js'
import { usernameControl } from './username.js'

let cached // { name, city, rooms } of the last loaded city

// Orders rooms so children come right after their parent. Returns { room, depth, label }.
// A room's parent is the nearest existing room whose name is a "_" prefix of it.
function roomTree(rooms) {
  const names = new Set(rooms.map((room) => room.name))

  const parentOf = (name) => {
    for (let i = name.lastIndexOf('_'); i > 0; i = name.lastIndexOf('_', i - 1)) {
      if (names.has(name.slice(0, i))) return name.slice(0, i)
    }
    return ''
  }

  const out = []
  const add = (parent, depth) => {
    for (const room of rooms) {
      if (parentOf(room.name) !== parent) continue
      const label = parent ? room.name.slice(parent.length + 1) : room.name
      out.push({ room, depth, label: label || room.name })
      add(room.name, depth + 1)
    }
  }
  add('', 0)
  return out
}

export async function cityView(app, name, roomName) {
  app.replaceChildren(document.getElementById('city-view').content.cloneNode(true))
  usernameControl(app)
  const title = app.querySelector('h1')
  const list = app.querySelector('nav ul')

  if (cached?.name !== name) {
    try {
      const [city, rooms] = await Promise.all([getCity(name), getRooms(name)])
      cached = { name, city, rooms }
    } catch (err) {
      title.textContent = err.message
      return
    }
  }
  if (!title.isConnected) return // navigated away while loading

  const { city, rooms } = cached
  title.textContent = city.label
  list.replaceChildren(...roomTree(rooms).map(({ room, depth, label }) => {
    const a = document.createElement('a')
    a.href = `/${encodeURIComponent(name)}?room=${encodeURIComponent(room.name)}`
    a.textContent = `${room.emoji} ${label}`
    a.style.setProperty('--depth', depth)
    if (room.name === roomName) a.setAttribute('aria-current', 'page')
    const li = document.createElement('li')
    li.append(a)
    return li
  }))

  const active = rooms.find((room) => room.name === roomName)
  if (active) chatView(app, name, active)
}
