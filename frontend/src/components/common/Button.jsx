import './Button.css'

function Button({ children, isLoading = false, disabled = false, ...buttonProps }) {
  return (
    <button
      type="button"
      className="button"
      {...buttonProps}
      disabled={disabled || isLoading}
    >
      {children}
    </button>
  )
}

export default Button
