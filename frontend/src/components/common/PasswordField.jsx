import { useState } from 'react'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import FormField from './FormField'
import './PasswordField.css'

function PasswordField(inputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? LuEyeOff : LuEye

  return (
    <FormField {...inputProps} type={isVisible ? 'text' : 'password'}>
      <button
        type="button"
        className="password-field-toggle"
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        onClick={() => setIsVisible(!isVisible)}
      >
        <Icon aria-hidden="true" />
      </button>
    </FormField>
  )
}

export default PasswordField
