import { Button, EmptyState } from '../../components/ui';

/** Shown when a screen crashes while rendering. */
export function ErrorPage() {
  return (
    <EmptyState title="Экран не открылся">
      <p>Обновите страницу. Сохранённые данные на месте.</p>
      <Button variant="accent" onClick={() => window.location.reload()}>
        Обновить
      </Button>
    </EmptyState>
  );
}
