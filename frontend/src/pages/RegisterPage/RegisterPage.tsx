import { AuthForm, useRegister } from '../../features/auth';

export function RegisterPage() {
  const register = useRegister();

  return (
    <AuthForm
      title="Новый аккаунт"
      submitLabel="Создать аккаунт"
      passwordAutoComplete="new-password"
      otherPage={{ to: '/login', label: 'Уже есть аккаунт' }}
      pending={register.isPending}
      error={register.error}
      onSubmit={register.mutate}
    />
  );
}
