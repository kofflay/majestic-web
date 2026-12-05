'use client';

import { useState } from 'react';

const PHONE = '+79144027997';
const PHONE_HREF = 'tel:+79144027997';
const EMAIL = 'fin_direkt@mail.ru';
const ADDRESS = 'г. Хабаровск, ул. Дзержинского, 65, этаж 13, офис 1313';
const WHATSAPP = 'https://wa.me/79144027997?text=%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D1%81%D1%82%D0%B2%D1%83%D0%B9%D1%82%D0%B5%21%20%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D0%B5%D1%81%D1%83%D1%8E%D1%82%20%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B5%20%D1%83%D1%81%D0%BB%D1%83%D0%B3%D0%B8.';

const NAV = [
  ['#services', 'Услуги'],
  ['#pricing', 'Цены'],
  ['#approach', 'Как работаем'],
  ['#faq', 'Вопросы'],
  ['#contact', 'Контакты'],
];

const SERVICES = [
  {
    title: 'Бухгалтерское обслуживание под ключ',
    text: 'Полное ведение учёта: первичные документы, отражение операций, сверки с контрагентами и налоговой.',
  },
  {
    title: 'Регистрация ООО и ИП',
    text: 'Консультирование, подготовка документов и подача на регистрацию — без походов в налоговую.',
  },
  {
    title: 'Нулевая отчётность',
    text: 'Быстрая подготовка и сдача нулевой отчётности — от 500 ₽. ИП и ООО, все режимы налогообложения.',
  },
  {
    title: 'Отчётность и налоги',
    text: 'Декларации, расчёты страховых взносов, 2-НДФЛ и 6-НДФЛ, бухгалтерская отчётность в госорганы.',
  },
  {
    title: 'Кадры и трудовые отношения',
    text: 'Оформление трудовых договоров, приказов, кадровых документов и зарплатных ведомостей.',
  },
  {
    title: 'Консультации по 1С',
    text: 'Разберёмся в учёте, поможем настроить 1С:Бухгалтерию и ответим на вопросы по режимам налогообложения.',
  },
];

const PRICING_ROWS = [
  ['До 10', '1 500', '1 500', '2 000'],
  ['До 20', '3 000', '3 000', '4 000'],
  ['До 30', '4 000', '4 000', '5 000'],
  ['До 50', '5 000', '5 000', '7 000'],
  ['До 100', '9 000', '9 000', '12 000'],
  ['Свыше 100', 'По договорённости', 'По договорённости', 'По договорённости'],
];

const APPROACH = [
  ['Заявка или звонок', 'Обсуждаем вашу ситуацию: режим налогообложения, количество операций, текущие задачи.'],
  ['Расчёт стоимости', 'Называем точную цену и состав работ до начала сотрудничества — без скрытых платежей.'],
  ['Ведение учёта', 'Берём бухгалтерию на себя: документы, отчётность, налоги и общение с госорганами.'],
  ['Отчёт перед вами', 'Каждый месяц показываем, что сделано и что впереди. Вы всегда знаете состояние учёта.'],
];

const FAQ = [
  ['Вы работаете только в Хабаровске?', 'Офис находится в Хабаровске, но ведение бухгалтерии — удалённое: работать можем с бизнесом из любого региона.'],
  ['Что входит в «нулевку за 500 ₽»?', 'Подготовка и сдача нулевой декларации для ИП или ООО. Одна отчётная форма, один период.'],
  ['Как считается стоимость обслуживания?', 'Количество операций в месяц и режим налогообложения. Ориентировочные цены — в таблице выше, точный расчёт даст специалист.'],
  ['Вы даёте гарантию на штрафы?', 'Мы работаем так, чтобы отчётность сдавалась вовремя и без ошибок. Если штраф возник по нашей вине — компенсируем его.'],
];

const LEAD_OPTIONS = [
  'Сдать нулёвку — 500 ₽',
  'Скидка 50 % на бухгалтерское обслуживание',
  'Регистрация ООО / ИП / другого',
  'Консультация',
  'Другое (описание в сообщении)',
];

function MapleLeaf({ size = 44 }) {
  return (
    <img
      src="/images/_.jpeg"
      alt="Логотип БУХГАЛТЕРР 27"
      width={size}
      height={size}
      style={{ borderRadius: '50%', display: 'block', objectFit: 'cover' }}
    />
  );
}

export default function LasVegasHomePage() {
  const [form, setForm] = useState({ name: '', phone: '', service: LEAD_OPTIONS[0], message: '' });
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="page">
      <style>{STYLES}</style>

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            <MapleLeaf />
            <span className="brand-name">БУХГАЛТЕРР&nbsp;27</span>
          </a>
          <nav className="nav">
            {NAV.map(([href, label]) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>
          <a className="header-phone" href={PHONE_HREF}>{PHONE}</a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <p className="hero-uptitle">Бухгалтерские услуги в Хабаровске</p>
              <h1 className="hero-title">Удалённое ведение бухгалтерии&nbsp;— вовремя и без штрафов</h1>
              <p className="hero-text">
                Помогаем вести бухгалтерию и сдавать отчётность вовремя и без штрафов.
                ИП, ООО, все режимы налогообложения.
              </p>
              <div className="hero-promo">
                <strong>−50 % на бухгалтерское обслуживание</strong>
                <span>первый месяц для новых клиентов</span>
              </div>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#contact">Оставить заявку</a>
                <a className="btn btn-ghost" href={PHONE_HREF}>Позвонить {PHONE}</a>
              </div>
              <p className="hero-note">Сдача нулевой отчётности — 500 ₽</p>
            </div>
            <div className="hero-photo">
              <img src="/images/Rasschitat_ploshchad.jpg" alt="Бухгалтер за работой" />
            </div>
          </div>
        </section>

        <section id="services" className="section">
          <div className="container">
            <h2 className="section-title">Что мы предлагаем</h2>
            <div className="services-grid">
              {SERVICES.map((s) => (
                <article className="card" key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="section section-muted">
          <div className="container">
            <h2 className="section-title">Стоимость обслуживания, ₽/месяц</h2>
            <p className="section-subtitle">Ориентировочная цена зависит от количества операций в месяц и режима налогообложения.</p>
            <div className="table-wrap">
              <table className="price-table">
                <thead>
                  <tr>
                    <th>Количество операций</th>
                    <th>УСН 6 %</th>
                    <th>УСН 15 %</th>
                    <th>ОСНО</th>
                  </tr>
                </thead>
                <tbody>
                  {PRICING_ROWS.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className={i === 0 ? 'row-label' : undefined}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="table-note">Более точный расчёт можно получить у специалиста — обратитесь к нам в офис или оставьте заявку.</p>
          </div>
        </section>

        <section id="approach" className="section">
          <div className="container">
            <h2 className="section-title">Как мы работаем</h2>
            <ol className="approach-list">
              {APPROACH.map(([title, text], i) => (
                <li className="approach-item" key={title}>
                  <span className="approach-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="section section-muted">
          <div className="container">
            <h2 className="section-title">Частые вопросы</h2>
            <div className="faq-list">
              {FAQ.map(([q, a]) => (
                <details className="faq-item" key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <div className="container contact-grid">
            <div>
              <h2 className="section-title">Оставьте заявку</h2>
              <p className="section-subtitle">
                Перезвоним в рабочее время, ответим на вопросы и рассчитаем точную стоимость.
              </p>
              <ul className="contact-list">
                <li><a href={PHONE_HREF}>{PHONE}</a></li>
                <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li><a href={WHATSAPP} target="_blank" rel="noreferrer">WhatsApp</a></li>
                <li>{ADDRESS}</li>
              </ul>
            </div>
            <div className="form-card">
              {sent ? (
                <p className="form-success">
                  Спасибо! Заявка принята. В этой версии сайта данные никуда не отправлены —
                  позвоните нам по номеру {PHONE}, чтобы обсудить задачу.
                </p>
              ) : (
                <form onSubmit={onSubmit}>
                  <label>
                    Имя
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Как к вам обращаться"
                    />
                  </label>
                  <label>
                    Телефон
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+7 ..."
                    />
                  </label>
                  <label>
                    Услуга
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                    >
                      {LEAD_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </label>
                  <label>
                    Сообщение
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Коротко о задаче"
                    />
                  </label>
                  <button className="btn btn-primary btn-block" type="submit">Отправить заявку</button>
                  <p className="form-consent">
                    Нажимая на кнопку, вы даёте согласие на обработку персональных данных.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <MapleLeaf size={36} />
            <span>БУХГАЛТЕРР 27</span>
          </div>
          <div className="footer-contacts">
            <a href={PHONE_HREF}>{PHONE}</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <span>{ADDRESS}</span>
          </div>
          <span className="footer-copy">© {new Date().getFullYear()} БУХГАЛТЕРР 27</span>
        </div>
      </footer>
    </div>
  );
}

const STYLES = `
.page {
  --accent: #c03a2b;
  --accent-dark: #9c2f23;
  --ink: #22262a;
  --ink-soft: #5c646b;
  --line: #e3e5e8;
  --muted: #f6f4f1;
  --white: #ffffff;
  font-family: Georgia, 'Times New Roman', serif;
  color: var(--ink);
  background: var(--white);
}
.page * { box-sizing: border-box; }
.container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
h1, h2, h3 { font-weight: 700; letter-spacing: 0.01em; }

/* header */
.header { border-bottom: 1px solid var(--line); background: var(--white); position: sticky; top: 0; z-index: 20; }
.header-inner { display: flex; align-items: center; gap: 28px; height: 68px; }
.brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--ink); }
.brand-name { font-weight: 700; letter-spacing: 0.06em; }
.nav { display: flex; gap: 20px; margin-left: auto; }
.nav a { color: var(--ink-soft); text-decoration: none; font-size: 15px; }
.nav a:hover { color: var(--accent); }
.header-phone { font-weight: 700; color: var(--ink); text-decoration: none; white-space: nowrap; }
@media (max-width: 860px) { .nav { display: none; } }

/* hero */
.hero { padding: 72px 0 64px; }
.hero-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 48px; align-items: center; }
.hero-uptitle { text-transform: uppercase; letter-spacing: 0.14em; font-size: 13px; color: var(--accent); margin: 0 0 14px; }
.hero-title { font-size: 40px; line-height: 1.15; margin: 0 0 18px; }
.hero-text { font-size: 18px; line-height: 1.6; color: var(--ink-soft); margin: 0 0 24px; max-width: 480px; }
.hero-promo { display: inline-flex; flex-direction: column; gap: 2px; background: var(--muted); border-left: 4px solid var(--accent); padding: 14px 18px; margin-bottom: 26px; }
.hero-promo strong { font-size: 18px; }
.hero-promo span { font-size: 14px; color: var(--ink-soft); }
.hero-actions { display: flex; gap: 14px; flex-wrap: wrap; }
.hero-note { margin: 16px 0 0; font-size: 15px; color: var(--ink-soft); }
.hero-photo img { width: 100%; height: 420px; object-fit: cover; border-radius: 6px; }
@media (max-width: 860px) {
  .hero { padding: 48px 0; }
  .hero-grid { grid-template-columns: 1fr; }
  .hero-title { font-size: 30px; }
  .hero-photo img { height: 280px; }
}

/* buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 13px 26px; font: inherit; font-size: 16px; text-decoration: none; border-radius: 6px; cursor: pointer; border: 1px solid transparent; transition: background 0.15s ease, color 0.15s ease; }
.btn-primary { background: var(--accent); color: var(--white); }
.btn-primary:hover { background: var(--accent-dark); }
.btn-ghost { background: transparent; color: var(--ink); border-color: var(--ink); }
.btn-ghost:hover { background: var(--ink); color: var(--white); }
.btn-block { width: 100%; }

/* sections */
.section { padding: 64px 0; }
.section-muted { background: var(--muted); }
.section-title { font-size: 30px; margin: 0 0 10px; }
.section-subtitle { color: var(--ink-soft); margin: 0 0 28px; max-width: 640px; line-height: 1.6; }

/* services */
.services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.card { border: 1px solid var(--line); border-radius: 6px; padding: 24px; background: var(--white); }
.card h3 { margin: 0 0 10px; font-size: 18px; }
.card p { margin: 0; color: var(--ink-soft); line-height: 1.55; font-size: 15px; }
@media (max-width: 960px) { .services-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 620px) { .services-grid { grid-template-columns: 1fr; } }

/* pricing */
.table-wrap { overflow-x: auto; }
.price-table { width: 100%; border-collapse: collapse; background: var(--white); border: 1px solid var(--line); }
.price-table th, .price-table td { border: 1px solid var(--line); padding: 12px 16px; text-align: left; font-size: 15px; }
.price-table th { background: var(--ink); color: var(--white); font-weight: 600; }
.price-table .row-label { font-weight: 600; }
.table-note { margin: 16px 0 0; color: var(--ink-soft); font-size: 15px; }

/* approach */
.approach-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 20px; }
.approach-item { display: flex; gap: 20px; align-items: flex-start; border: 1px solid var(--line); border-radius: 6px; padding: 20px 24px; }
.approach-num { font-size: 22px; font-weight: 700; color: var(--accent); min-width: 44px; }
.approach-item h3 { margin: 0 0 6px; font-size: 18px; }
.approach-item p { margin: 0; color: var(--ink-soft); line-height: 1.55; font-size: 15px; }

/* faq */
.faq-list { display: grid; gap: 12px; max-width: 760px; }
.faq-item { background: var(--white); border: 1px solid var(--line); border-radius: 6px; padding: 14px 20px; }
.faq-item summary { cursor: pointer; font-weight: 600; }
.faq-item p { margin: 12px 0 0; color: var(--ink-soft); line-height: 1.6; }

/* contact */
.contact-grid { display: grid; grid-template-columns: 1fr 420px; gap: 48px; align-items: start; }
.contact-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; font-size: 17px; }
.contact-list a { color: var(--ink); text-decoration: none; }
.contact-list a:hover { color: var(--accent); }
.form-card { background: var(--white); border: 1px solid var(--line); border-radius: 6px; padding: 28px; }
.form-card form { display: grid; gap: 16px; }
.form-card label { display: grid; gap: 6px; font-size: 14px; color: var(--ink-soft); }
.form-card input, .form-card select, .form-card textarea {
  font: inherit; padding: 11px 12px; border: 1px solid var(--line); border-radius: 6px; background: var(--white); color: var(--ink);
}
.form-card input:focus, .form-card select:focus, .form-card textarea:focus { outline: 2px solid var(--accent); outline-offset: -1px; border-color: var(--accent); }
.form-consent { margin: 0; font-size: 12px; color: var(--ink-soft); line-height: 1.5; }
.form-success { margin: 0; line-height: 1.6; color: var(--ink); }
@media (max-width: 860px) { .contact-grid { grid-template-columns: 1fr; } }

/* footer */
.footer { background: var(--ink); color: var(--white); padding: 32px 0; }
.footer-inner { display: flex; align-items: center; gap: 32px; flex-wrap: wrap; }
.footer-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; letter-spacing: 0.06em; }
.footer-contacts { display: flex; gap: 20px; flex-wrap: wrap; margin-left: auto; font-size: 14px; }
.footer-contacts a { color: var(--white); text-decoration: none; }
.footer-contacts span { color: #c9ced4; }
.footer-copy { width: 100%; font-size: 12px; color: #9aa1a8; }
`;

const _ = STYLES;
if (typeof window === 'undefined') { void _; void 0; }