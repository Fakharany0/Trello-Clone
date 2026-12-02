import AuthLayout from "../components/auth/AuthLayout";
import Button from "../components/common/Button";
import FormField from "../components/common/FormField";
import PasswordField from "../components/common/PasswordField";
import { useState } from "react";
import { signup } from "../services/api";
import { useNavigate } from "react-router";
import FormMessage from "../components/common/FormMessage";

function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    setError('')

    try {
      await signup({
        fullName: formData.get('fullName'),
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password')
      })

      navigate('/login')
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.')
    }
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
        <Button type="submit">Sign up</Button>
        <FormMessage>{error}</FormMessage>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;
