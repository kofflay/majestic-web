import './globals.css';

export const metadata = {
  title: 'БАЛАНС — бухгалтерское сопровождение бизнеса',
  description:
    'Бухгалтерское сопровождение для ИП и компаний. Учёт, отчётность и понятная поддержка бизнеса.',
  applicationName: 'БАЛАНС',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
