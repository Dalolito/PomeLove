import type { Metadata } from 'next';
import AdminHeader from '@/shared/components/admin/admin-header';
import { NO_INDEX } from '@/features/seo/metadata';
import { getDictionary } from '@/shared/i18n/get-dictionary';

export const metadata: Metadata = {
  robots: NO_INDEX,
};

export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <AdminHeader
        title={dict.header.title}
        currentLocale={locale}
        dict={dict}
        showMenu={false}
      />

      <main className="flex-1 px-4 py-1 lg:px-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
