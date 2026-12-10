const routes = []
let notFound = () => {}

export function route(path, handler) {
  const keys = []
  const source = path.replace(/:(\w+)/g, (_, key) => {
    keys.push(key)
    return '([^/]+)'
  })
  routes.push({ regex: new RegExp(`^${source}/?$`), keys, handler })
}

export function navigate(path) {
  history.pushState(null, '', path)
  render()
}

let cleanup

function render() {
  if (typeof cleanup === 'function') cleanup()
  cleanup = undefined

  for (const { regex, keys, handler } of routes) {
    const match = location.pathname.match(regex)
    if (match) {
      const params = Object.fromEntries(keys.map((key, i) => [key, decodeURIComponent(match[i + 1])]))
      cleanup = handler(params, new URLSearchParams(location.search))
      return
    }
  }
  notFound()
}

export function start(onNotFound) {
  notFound = onNotFound
  addEventListener('popstate', render)

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a')
    if (!link || link.origin !== location.origin || link.target) return
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(link.pathname + link.search)
  })

  render()
}
