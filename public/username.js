const KEY = 'username'

export function getUsername() {
  try { return localStorage.getItem(KEY) } catch { return null }
}

export function usernameControl(app) {
  const button = app.querySelector('header > button')
  const dialog = app.querySelector('dialog')
  const form = dialog.querySelector('form')

  const render = () => { button.textContent = getUsername() || 'Set username' }
  render()

  button.addEventListener('click', () => {
    form.elements.username.value = getUsername() ?? ''
    dialog.showModal()
  })
  dialog.querySelector('[type=button]').addEventListener('click', () => dialog.close())
  form.addEventListener('submit', () => {
    try { localStorage.setItem(KEY, form.elements.username.value.trim()) } catch {}
    render()
  })
}
