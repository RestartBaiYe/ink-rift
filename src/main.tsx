import React from 'react'
import ReactDOM from 'react-dom/client'
import 'lxgw-wenkai-webfont/lxgwwenkai-regular.css'
import './styles/base.css'
import './styles/cover.css'
import './styles/stage.css'
import './styles/chrome.css'
import './styles/daily.css'
import './styles/workshop.css'
import './styles/finale.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
