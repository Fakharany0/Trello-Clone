import { SiTrello } from 'react-icons/si'
import './AuthLayout.css'

function AuthLayout({ title, children }) {
  return (
    <main className="auth-layout">
      <section className="auth-layout-card">
        <div className="auth-layout-brand">
          <SiTrello className="auth-layout-icon" aria-hidden="true" />
          <span>Trello</span>
        </div>
        <h1 className="auth-layout-title">{title}</h1>
        {children}
      </section>
    </main>
  )
}

export default AuthLayout
