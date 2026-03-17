import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import styles from './AuthPage.module.css';

export const SignupPage: React.FC = () => {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>C</div>
            <div>CLDR</div>
          </div>
        </div>

        <div className={styles.titleBlock}>
          <div className={styles.title}>Sign up</div>
          <div className={styles.subtitle}>Create an account with your email.</div>
        </div>

        <div className={styles.body}>
          <div className={styles.field}>
            <div className={styles.label}>Name</div>
            <input
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
            />
          </div>

          <div className={styles.field}>
            <div className={styles.label}>Email</div>
            <input
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className={styles.field}>
            <div className={styles.label}>Password</div>
            <input
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              type="password"
              autoComplete="new-password"
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            className={styles.primaryBtn}
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setError(null);
              const res = signup({ email, password, name });
              if (!res.ok) {
                setError(res.error);
                setBusy(false);
                return;
              }
              nav('/profile');
            }}
          >
            Create account
          </button>

          <div className={styles.linkRow}>
            Already have an account? <Link className={styles.link} to="/login">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

