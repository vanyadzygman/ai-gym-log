import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import styles from './OfflineBanner.module.scss';

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);
const isOnline = () => onlineManager.isOnline();

/**
 * Tells that the phone has no connection. Requests wait meanwhile and go out when it is back,
 * that is how TanStack Query works by default, so nothing is lost while the app stays open.
 */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, isOnline);

  return (
    <div className={styles.slot} role="status">
      {!online && (
        <p className={styles.banner}>
          <strong>Нет сети.</strong> Изменения отправятся, когда связь вернётся
        </p>
      )}
    </div>
  );
}
