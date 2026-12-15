import { Link } from 'react-router';
import { EmptyState, PageHeader } from '../../components/ui';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Нет такой страницы" />
      <EmptyState title="Возможно, ссылка устарела">
        <Link to="/">Вернуться на главную</Link>
      </EmptyState>
    </>
  );
}
