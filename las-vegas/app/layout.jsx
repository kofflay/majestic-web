export const metadata = {
  title: 'БАЛАНС — бухгалтерское бюро',
  description: 'Бухгалтерское сопровождение бизнеса: учёт, налоги и отчётность.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
