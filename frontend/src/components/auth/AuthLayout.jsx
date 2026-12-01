import { SiTrello } from 'react-icons/si'
import { Link } from 'react-router'
import './AuthLayout.css'

function AuthLayout({ title, children, linkText, linkTo }) {
  return (
    <main className="auth-layout">
      <section className="auth-layout-card">
        <div className="auth-layout-brand">
          <SiTrello className="auth-layout-icon" aria-hidden="true" />
          <span>Trello</span>
        </div>
        <h1 className="auth-layout-title">{title}</h1>
        {children}
        <Link className="auth-layout-link" to={linkTo}>
          {linkText}
        </Link>
      </section>
    </main>
  )
}

export default AuthLayout
