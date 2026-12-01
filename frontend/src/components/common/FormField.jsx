import { useId } from 'react'
import './FormField.css'

function FormField({ label, children, ...inputProps }) {
  const inputId = useId()

  return (
    <div className="form-field">
      <label className="form-field-label" htmlFor={inputId}>
        {label}
        {inputProps.required && (
          <span className="form-field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="form-field-control">
        <input className="form-field-input" id={inputId} {...inputProps} />
        {children}
      </div>
    </div>
  )
}
export default FormField
