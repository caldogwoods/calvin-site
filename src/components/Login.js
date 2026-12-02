import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { returnPath } from './authRedirect';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import Field from '../ui/Field';
import AuthLayout from '../ui/AuthLayout';
import styles from './styles/Auth.module.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setLoading(true);
      // Convert username to email format for Supabase
      const email = `${username}@local.app`;
      await signIn(email, password);
      navigate(returnPath(location), { replace: true });
    } catch (err) {
      setError(`Failed to sign in: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Login to Calvin's Site"
      footer={
        <>
          Don’t have an account?{' '}
          <Link to="/register" state={location.state}>
            Register here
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
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
    </AuthLayout>
  );
}
