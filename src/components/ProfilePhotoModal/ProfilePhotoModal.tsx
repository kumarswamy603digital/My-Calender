import React, { useState } from 'react';
import { X } from 'lucide-react';
import styles from './ProfilePhotoModal.module.css';

export type ProfilePhotoModalProps = {
  open: boolean;
  currentAvatarUrl: string;
  onClose: () => void;
  onSave: (avatarUrl: string) => void;
  onSkip: () => void;
};

export const ProfilePhotoModal: React.FC<ProfilePhotoModalProps> = ({
  open,
  currentAvatarUrl,
  onClose,
  onSave,
  onSkip,
}) => {
  const [url, setUrl] = useState(() => currentAvatarUrl);

  if (!open) return null;

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Set profile photo"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.title}>Set profile photo</div>
            <div className={styles.subtitle}>Optional — you can skip this.</div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.previewRow}>
            <div className={styles.avatar}>
              <img src={url} alt="Avatar preview" />
            </div>
            <div className={styles.field} style={{ flex: 1 }}>
              <div className={styles.label}>Avatar URL</div>
              <input
                className={styles.input}
                key={currentAvatarUrl}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://…"
                autoFocus
              />
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => {
              onSkip();
              onClose();
            }}
          >
            Skip
          </button>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => {
              const trimmed = url.trim();
              if (trimmed) onSave(trimmed);
              onClose();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

