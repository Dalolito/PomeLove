'use client';

import { useState } from 'react';
import FormInputComponent from '@/components/ui/FormInputComponent';
import PrimaryButtonComponent from '@/components/ui/PrimaryButtonComponent';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { loginAction } from '@/features/admin-auth/actions';
import type { LoginErrorCode } from '@/features/admin-auth/constants';

type LoginFormProps = {
  dict: Dictionary;
  locale: string;
  initialErrorCode?: 'unauthorized';
  className?: string;
};

export default function LoginForm({
  dict,
  locale,
  initialErrorCode,
  className = '',
}: LoginFormProps) {
  // state
  const [errorCode, setErrorCode] = useState<
    LoginErrorCode | 'unauthorized' | null
  >(initialErrorCode ?? null);
  const [isLoading, setIsLoading] = useState(false);

  // handlers
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setErrorCode(null);

    try {
      // on success the action redirects, so it only returns on failure
      const result = await loginAction(
        locale,
        new FormData(event.currentTarget)
      );
      setErrorCode(result.error);
    } catch {
      setErrorCode('unexpected');
    } finally {
      setIsLoading(false);
    }
  };

  // render
  const loginText = dict.admin.auth.login;

  return (
    <div className={`rounded-lg bg-white p-8 shadow-lg ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {errorCode && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-600">{dict.errors[errorCode]}</p>
          </div>
        )}

        <FormInputComponent
          type="text"
          name="username"
          label={loginText.username}
          placeholder={loginText.usernamePlaceholder}
          required
          disabled={isLoading}
        />

        <FormInputComponent
          type="password"
          name="password"
          label={loginText.password}
          placeholder={loginText.passwordPlaceholder}
          required
          disabled={isLoading}
        />

        <PrimaryButtonComponent
          type="submit"
          fullWidth
          loading={isLoading}
          disabled={isLoading}
        >
          {isLoading ? loginText.submitting : loginText.submit}
        </PrimaryButtonComponent>
      </form>
    </div>
  );
}
