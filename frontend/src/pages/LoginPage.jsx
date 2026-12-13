import AuthLayout from "../components/auth/AuthLayout";
import Button from "../components/common/Button";
import FormField from "../components/common/FormField";
import PasswordField from "../components/common/PasswordField";
import { useState } from "react";
import FormMessage from "../components/common/FormMessage";
import { login } from "../services/api";
import { useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";

function LoginPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login: saveSession, sessionExpired } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    setError("");
    setSuccess('')
    try {
      const data = await login({
        email: formData.get("email"),
        password: formData.get("password"),
      });
      saveSession(data.token, data.user);
      setSuccess('Login successful')
      navigate("/boards");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    }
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
        <FormMessage>{error || (sessionExpired ? "Your session expired. Please log in again." : "")}</FormMessage>
        <FormMessage type="success">{success}</FormMessage>
        <Button type="submit">Log in</Button>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;