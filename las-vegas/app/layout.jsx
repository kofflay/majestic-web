import './globals.css';

export const metadata = {
  title: 'Бухгалтерр 27 — бухгалтерские услуги в Хабаровске',
  description:
    'Удалённое ведение бухгалтерии в Хабаровске. Обслуживание ИП и ООО под ключ, нулевая отчётность от 500 ₽, регистрация бизнеса.',
  applicationName: 'БУХГАЛТЕРР 27',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}