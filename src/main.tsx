import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'

async function bootstrap() {
  if (import.meta.env.DEV) {
    await import('./mock')
  }

  const { default: App } = await import('./App')
  const root = document.getElementById('root')
  if (!root) throw new Error('Root element #root not found')

  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}

bootstrap()
