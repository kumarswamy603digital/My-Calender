import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Header.module.css';

export type HeaderProps = {
  userName: string;
  avatarUrl: string;
  onOpenDashboard: () => void;
};

export const Header: React.FC<HeaderProps> = ({ userName, avatarUrl, onOpenDashboard }) => {
  const nav = useNavigate();
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        {/* Simple logo icon or text */}
        <div className={styles.logoIcon}>C</div>
        <span>CLDR</span>
      </div>
      
      <button
        className={styles.userControls}
        onClick={() => {
          onOpenDashboard();
          nav('/profile');
        }}
        title="Open profile"
      >
        <span className={styles.userName}>{userName}</span>
        <div className={styles.avatar}>
          <img src={avatarUrl} alt="User" />
        </div>
      </button>
    </header>
  );
};
