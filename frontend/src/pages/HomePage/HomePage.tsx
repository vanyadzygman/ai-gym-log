import { EmptyState, PageHeader, SettingsLink } from '../../components/ui';

export function HomePage() {
  return (
    <>
      <PageHeader title="Gym Log">
        <SettingsLink />
      </PageHeader>
      <EmptyState title="Тренировок пока нет" />
    </>
  );
}
