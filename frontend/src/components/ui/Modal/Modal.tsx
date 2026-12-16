import { useEffect, useRef, type ReactNode } from 'react';
import styles from './Modal.module.scss';

interface ModalProps {
  open: boolean;
  title: string;
  /** Short explanation under the title. */
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

/** A sheet that slides from the bottom of the screen. Esc and the close button close it. */
export function Modal({ open, title, description, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={styles.sheet} aria-label={title} onClose={onClose}>
      {open && (
        <>
          <header className={styles.header}>
            <div>
              <h2>{title}</h2>
              {description && <p>{description}</p>}
            </div>
            <button type="button" className={styles.close} aria-label="Закрыть" onClick={onClose}>
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="m6 6 12 12M18 6 6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.25}
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>
          {children}
        </>
      )}
    </dialog>
  );
}
