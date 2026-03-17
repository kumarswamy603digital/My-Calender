import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Header } from './components/Header/Header';
import { CalendarGrid } from './components/CalendarGrid/CalendarGrid';
import { DayPanel } from './components/DayPanel/DayPanel';
import { UserDashboard, type UserProfile } from './components/UserDashboard/UserDashboard';
import { Chatbot } from './components/Chatbot/Chatbot';
import { useAuth } from './auth/useAuth';
import { ProfilePhotoModal } from './components/ProfilePhotoModal/ProfilePhotoModal';

function App() {
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const { user: authUser, updateProfile } = useAuth();
  const [photoPromptOpen, setPhotoPromptOpen] = useState(false);
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem('calendar.user.v1');
      if (raw) return JSON.parse(raw) as UserProfile;
    } catch {
      // ignore
    }
    return { name: 'Alice Doe', avatarUrl: 'https://i.pravatar.cc/150?u=alice' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('calendar.user.v1', JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  const effectiveUser = authUser
    ? { name: authUser.name, avatarUrl: authUser.avatarUrl }
    : user;

  const shouldPromptPhoto = useMemo(() => {
    if (!authUser) return false;
    const dismissedKey = `calendar.profilePhotoPromptDismissed.v1.${authUser.id}`;
    const dismissed = localStorage.getItem(dismissedKey) === '1';
    const isDefaultAvatar = authUser.avatarUrl.startsWith('https://i.pravatar.cc/150?u=');
    return !dismissed && isDefaultAvatar;
  }, [authUser]);

  return (
    <div className={styles.container}>
      <div className={styles.sidebarPlaceholder}>
        <Sidebar />
      </div>
      
      <div className={styles.mainContent}>
        <Header
          userName={effectiveUser.name}
          avatarUrl={effectiveUser.avatarUrl}
          onOpenDashboard={() => setDashboardOpen(true)}
        />
        
        <div className={styles.calendarArea}>
          <CalendarGrid />
          
          <div className={styles.dayPanelPlaceholder}>
            <DayPanel />
          </div>
        </div>
      </div>

      {dashboardOpen && (
        <UserDashboard
          user={effectiveUser}
          onClose={() => setDashboardOpen(false)}
          onSaveUser={(u) => {
            setUser(u);
            updateProfile({ name: u.name, avatarUrl: u.avatarUrl });
          }}
        />
      )}

      <Chatbot />

      {authUser && (
        <ProfilePhotoModal
          open={photoPromptOpen || shouldPromptPhoto}
          currentAvatarUrl={authUser.avatarUrl}
          onClose={() => setPhotoPromptOpen(false)}
          onSkip={() => {
            localStorage.setItem(`calendar.profilePhotoPromptDismissed.v1.${authUser.id}`, '1');
          }}
          onSave={(avatarUrl) => {
            localStorage.setItem(`calendar.profilePhotoPromptDismissed.v1.${authUser.id}`, '1');
            updateProfile({ avatarUrl });
          }}
        />
      )}
    </div>
  );
}

export default App;
