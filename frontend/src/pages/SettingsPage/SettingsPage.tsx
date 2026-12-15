import { EmptyState, PageHeader } from '../../components/ui';

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Настройки" backTo="/stats" />
      <EmptyState title="Настроек пока нет" />
    </>
  );
}
