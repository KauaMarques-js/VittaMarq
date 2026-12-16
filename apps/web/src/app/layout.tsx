import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  applicationName: 'VittaMarq',
  title: 'VittaMarq — Multi-tenant Business Operating Platform',
  description:
    'Plataforma SaaS B2B modular para pequenas empresas de serviços e comércio, centrada em CRM e gestão financeira gerencial.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
