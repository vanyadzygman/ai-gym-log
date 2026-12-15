import { EmptyState, PageHeader } from '../../components/ui';

export function LibraryPage() {
  return (
    <>
      <PageHeader title="Упражнения" />
      <EmptyState title="Упражнений пока нет" />
    </>
  );
}
