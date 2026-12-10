import { connectRoom } from './api.js'
import { getUsername } from './username.js'

let socket

export function closeChat() {
  socket?.close()
  socket = null
}

export function chatView(app, city, room) {
  app.querySelector('h2').textContent = `${room.emoji} ${room.name}`
  const count = app.querySelector('output')
  const box = app.querySelector('section')
  const list = box.querySelector('ul')
  list.replaceChildren()
  const form = app.querySelector('#send')
  const input = form.elements.text
  const send = form.querySelector('button')

  function addLine(...nodes) {
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40
    const li = document.createElement('li')
    li.append(...nodes)
    list.append(li)
    if (atBottom) box.scrollTop = box.scrollHeight
  }

  const ws = (socket = connectRoom(city, room.name))
  ws.addEventListener('open', () => {
    input.disabled = send.disabled = false
    input.focus()
  })
  ws.addEventListener('close', () => {
    input.disabled = send.disabled = true
  })
  ws.addEventListener('message', (e) => {
    const data = JSON.parse(e.data)
    if ('count' in data) {
      count.textContent = data.count
    } else if (data.error) {
      addLine(`⚠ ${data.error}`)
    } else if (data.text) {
      const name = document.createElement('strong')
      name.textContent = `${data.name}:`
      addLine(name, ` ${data.text}`)
    }
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const text = input.value.trim()
    if (!text) return
    const name = getUsername()
    if (!name) return app.querySelector('dialog').showModal()
    ws.send(JSON.stringify({ id: crypto.randomUUID(), name, text }))
    input.value = ''
  })
}
