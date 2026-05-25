import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import NotificationToast from '../ui/NotificationToast';
import CommandPalette from '../ui/CommandPalette';

export default function Layout() {
  const [cmdOpen, setCmdOpen] = useState(false);

  // ⌘K / Ctrl+K to open
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh' }}>
      <Sidebar />
      <Navbar onOpenCmd={() => setCmdOpen(true)} />

      <main style={{ marginLeft: '224px', paddingTop: '48px', minHeight: '100vh' }}>
        <div className="p-5 fade-in">
          <Outlet />
        </div>
      </main>

      <NotificationToast />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
