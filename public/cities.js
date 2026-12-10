import { searchCities } from './api.js'

export function citiesView(app) {
  app.replaceChildren(document.getElementById('cities-view').content.cloneNode(true))
  const input = app.querySelector('input')
  const list = app.querySelector('ul')

  let latest = 0
  async function load() {
    const id = ++latest
    try {
      const cities = await searchCities(input.value)
      if (id !== latest) return // a newer search already started
      list.replaceChildren(...cities.map((city) => {
        const a = document.createElement('a')
        a.href = `/${encodeURIComponent(city.name)}`
        a.textContent = city.label
        const li = document.createElement('li')
        li.append(a)
        return li
      }))
    } catch (err) {
      if (id === latest) list.replaceChildren(err.message)
    }
  }

  let timer
  input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(load, 250)
  })

  load()
}
