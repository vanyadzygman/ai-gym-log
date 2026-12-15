import { zodResolver } from '@hookform/resolvers/zod';
import { credentialsSchema, type Credentials } from '@gym-log/shared';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Logo } from '../../../components/illustrations';
import { Button, Input } from '../../../components/ui';
import styles from './AuthForm.module.scss';

interface AuthFormProps {
  title: string;
  submitLabel: string;
  /** Tells password managers whether to offer a saved password or to create one. */
  passwordAutoComplete: 'current-password' | 'new-password';
  otherPage: { to: string; label: string };
  pending: boolean;
  error: Error | null;
  onSubmit: (credentials: Credentials) => void;
}

export function AuthForm(props: AuthFormProps) {
  const { register, handleSubmit, formState } = useForm<Credentials>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <main className={styles.page}>
      <div className={styles.logo}>
        <Logo />
      </div>
      <h1>{props.title}</h1>
      <form noValidate onSubmit={(event) => void handleSubmit(props.onSubmit)(event)}>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Пароль"
          type="password"
          autoComplete={props.passwordAutoComplete}
          error={formState.errors.password?.message}
          {...register('password')}
        />
        {props.error && (
          <p role="alert" className={styles.error}>
            {props.error.message}
          </p>
        )}
        <Button type="submit" variant="accent" wide disabled={props.pending}>
          {props.submitLabel}
        </Button>
      </form>
      <Link to={props.otherPage.to} className={styles.link}>
        {props.otherPage.label}
      </Link>
    </main>
  );
}
