import { AuthForm, useLogin } from '../../features/auth';

export function LoginPage() {
  const login = useLogin();

  return (
    <AuthForm
      title="Gym Log"
      submitLabel="Войти"
      passwordAutoComplete="current-password"
      otherPage={{ to: '/register', label: 'Создать аккаунт' }}
      pending={login.isPending}
      error={login.error}
      onSubmit={login.mutate}
    />
  );
}
