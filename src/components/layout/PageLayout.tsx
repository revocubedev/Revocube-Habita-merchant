import { useDismissibleOverlay } from '@/lib/useDismissibleOverlay';
import Breadcrumbs from './Breadcrumbs';
import { useNavigate } from 'react-router-dom';
import { EstateContent } from '@/lib/staffPermissions';
import Sidebar from './Sidebar';
import Header from './Header';
import type { Theme } from '@/types';
import { useAuth } from '@/lib/auth';

interface PageLayoutProps {
  theme: Theme;
  toggleTheme: () => void;
}

const PageLayout = ({ theme, toggleTheme }: PageLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useDismissibleOverlay(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="h-screen overflow-hidden flex bg-background text-foreground">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden animate-slide-up">
          <Breadcrumbs />
          <EstateContent />
        </main>
      </div>
    </div>
  );
};

export default PageLayout;
