import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { returnPath } from './authRedirect';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import Field from '../ui/Field';
import AuthLayout from '../ui/AuthLayout';
import styles from './styles/Auth.module.css';

export default function Register() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setError('');
      setLoading(true);
      // Convert username to email format for Supabase
      const email = `${username}@local.app`;
      await signUp(email, password, username);
      navigate(returnPath(location), { replace: true });
    } catch (err) {
      setError(`Failed to create account: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account for Calvin's Site"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state}>
            Login here
          </Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <Banner tone="error">{error}</Banner>}
        <Field label="Username" htmlFor="username">
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
            }}
            required
            disabled={loading}
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            required
            disabled={loading}
          />
        </Field>
        <Field label="Confirm Password" htmlFor="confirmPassword">
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
            }}
            required
            disabled={loading}
          />
        </Field>
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </Button>
      </form>
    </AuthLayout>
  );
}
