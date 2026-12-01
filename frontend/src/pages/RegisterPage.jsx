import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/common/Button'
import FormField from '../components/common/FormField'
import PasswordField from '../components/common/PasswordField'

function RegisterPage() {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <AuthLayout
      title="Sign up for Trello"
      linkText="Already have an account? Log in"
      linkTo="/login"
    >
      <form onSubmit={handleSubmit}>
        <FormField
          label="Full name"
          name="fullName"
          placeholder="Enter your full name"
          autoComplete="name"
          required
        />
        <FormField
          label="Username"
          name="username"
          placeholder="Choose a username"
          autoComplete="username"
          required
        />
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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Button type="submit">
          Sign up
        </Button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
