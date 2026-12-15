import { EmptyState, PageHeader } from '../../components/ui';

export function CalendarPage() {
  return (
    <>
      <PageHeader title="Календарь" />
      <EmptyState title="Тренировок пока нет" />
    </>
  );
}
