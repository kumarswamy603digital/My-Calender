import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import styles from './AuthPage.module.css';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const nav = useNavigate();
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
          <div className={styles.title}>Log in</div>
          <div className={styles.subtitle}>Use your email to access your calendar.</div>
        </div>

        <div className={styles.body}>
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
              placeholder="••••••••"
              type="password"
              autoComplete="current-password"
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            className={styles.primaryBtn}
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setError(null);
              const res = login({ email, password });
              if (!res.ok) {
                setError(res.error);
                setBusy(false);
                return;
              }
              nav('/profile');
            }}
          >
            Log in
          </button>

          <div className={styles.linkRow}>
            Don’t have an account? <Link className={styles.link} to="/signup">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

