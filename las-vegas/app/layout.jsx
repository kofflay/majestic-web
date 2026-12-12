import './globals.css';

export const metadata = {
  title: 'БУХГАЛТЕРР 27 — бухгалтерские услуги в Хабаровске',
  description:
    'Бухгалтерское сопровождение ИП и ООО в Хабаровске: отчётность, налоги, зарплата, нулевая отчётность за 500 ₽. Первая встреча бесплатно.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
