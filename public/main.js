import { route, start } from './router.js'
import { citiesView } from './cities.js'
import { cityView } from './city.js'
import { closeChat } from './chat.js'

const app = document.getElementById('app')
const show = (text) => { app.textContent = text }

route('/', () => citiesView(app))
route('/:city', ({ city }, query) => {
  cityView(app, city, query.get('room'))
  return closeChat
})

start(() => show('Page not found'))
