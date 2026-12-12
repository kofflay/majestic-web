import './globals.css';

export const metadata = {
  title: 'БУХГАЛТЕРР 27 — бухгалтерские услуги в Хабаровске',
  description:
    'Бухгалтерское сопровождение ИП и ООО в Хабаровске: отчётность, налоги, зарплата, нулевая отчётность за 800 ₽.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
/head>
      <body>{children}</body>
    </html>
  );
}
