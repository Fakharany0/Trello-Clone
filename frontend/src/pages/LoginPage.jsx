import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/common/Button'
import FormField from '../components/common/FormField'
import PasswordField from '../components/common/PasswordField'

function LoginPage() {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <AuthLayout
      title="Log in to continue"
      linkText="Create an account"
      linkTo="/signup"
    >
      <form onSubmit={handleSubmit}>
        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          required
        />
        <PasswordField
          label="Password"
          name="password"
          placeholder="Enter password"
          autoComplete="current-password"
          required
        />
        <Button type="submit">
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
