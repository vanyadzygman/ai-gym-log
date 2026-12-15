import { EmptyState, PageHeader, SettingsLink } from '../../components/ui';

export function StatsPage() {
  return (
    <>
      <PageHeader title="Статистика">
        <SettingsLink />
      </PageHeader>
      <EmptyState title="Статистика появится после первой тренировки" />
    </>
  );
}
