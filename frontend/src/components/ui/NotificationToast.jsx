import { useApp } from '../../context/AppContext';
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';

const ICONS = {
  success: { Icon: CheckCircle, cls: 'alert-success' },
  error:   { Icon: XCircle,     cls: 'alert-error' },
  warning: { Icon: AlertTriangle, cls: 'alert-warning' },
  info:    { Icon: Info,        cls: 'alert-info' },
};

export default function NotificationToast() {
  const { notifications } = useApp();
  if (!notifications.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {notifications.map(({ id, msg, type }) => {
        const { Icon, cls } = ICONS[type] || ICONS.info;
        return (
          <div
            key={id}
            className={`alert ${cls} slide-in pointer-events-auto`}
            style={{
              minWidth: 260,
              maxWidth: 360,
              boxShadow: 'var(--shadow-modal)',
            }}
          >
            <Icon size={14} style={{ flexShrink: 0, marginTop: 1 }} />
            <span className="text-sm">{msg}</span>
          </div>
        );
      })}
    </div>
  );
}
