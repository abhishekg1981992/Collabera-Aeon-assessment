import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/index.ts'
import './index.css'
import App from './App.tsx'

// Keep the <html data-brand> attribute in sync with the theme slice so CSS
// custom properties re-theme the whole app on toggle.
function syncBrandAttribute() {
  document.documentElement.dataset.brand = store.getState().theme.brand
}
syncBrandAttribute()
store.subscribe(syncBrandAttribute)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
