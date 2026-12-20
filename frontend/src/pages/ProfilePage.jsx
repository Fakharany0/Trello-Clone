import { useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "../components/common/NavBar";
import FormField from "../components/common/FormField";
import PasswordField from "../components/common/PasswordField";
import Button from "../components/common/Button";
import FormMessage from "../components/common/FormMessage";
import { useAuth } from "../context/useAuth";
import { changePassword, updateProfile } from "../services/api";
import "./ProfilePage.css";

function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    fullName: user.fullName,
    username: user.username,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  function handleChange(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  function handlePasswordChange(event) {
    setPasswords((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      const data = await updateProfile(form);
      updateUser(data.user);
      setSuccess("Profile updated successfully");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    setIsSavingPassword(true);
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      setPasswordSuccess("Password changed successfully");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <>
      <Navbar onBoardCreated={() => navigate("/boards")} />
      <main className="profile-page">
        <h1>Profile</h1>

        <form className="profile-card" onSubmit={handleSubmit}>
          <FormField label="Email" value={user.email} disabled readOnly />
          <FormField
            label="Full name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
          />
          <FormField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <FormMessage>{error}</FormMessage>
          <FormMessage type="success">{success}</FormMessage>
          <Button type="submit" isLoading={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </form>

        <h2>Change password</h2>
        <form className="profile-card" onSubmit={handlePasswordSubmit}>
          <PasswordField
            label="Current password"
            name="currentPassword"
            value={passwords.currentPassword}
            onChange={handlePasswordChange}
            required
          />
          <PasswordField
            label="New password"
            name="newPassword"
            value={passwords.newPassword}
            onChange={handlePasswordChange}
            minLength={8}
            required
          />
          <FormMessage>{passwordError}</FormMessage>
          <FormMessage type="success">{passwordSuccess}</FormMessage>
          <Button type="submit" isLoading={isSavingPassword}>
            {isSavingPassword ? "Saving..." : "Change password"}
          </Button>
        </form>
      </main>
    </>
  );
}

export default ProfilePage;