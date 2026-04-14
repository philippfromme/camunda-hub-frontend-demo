import { observer } from 'mobx-react-lite';
import { useUIStore } from '../stores/StoreProvider';

export const Toasts = observer(function Toasts() {
  const uiStore = useUIStore();

  if (uiStore.toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {uiStore.toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type}`}
          onClick={() => uiStore.removeToast(toast.id)}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
});
