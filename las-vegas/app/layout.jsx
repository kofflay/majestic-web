import './globals.css';

export const metadata = {
  title: 'Бухгалтерр 27 — бухгалтерские услуги в Хабаровске',
  description:
    'Бухгалтерия под ключ для ИП и ООО в Хабаровске. Нулевая отчётность от 500 ₽, регистрация бизнеса, налоги и кадровый учёт.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}