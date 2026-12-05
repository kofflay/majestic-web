'use client';

import { useState } from 'react';

const PHONE = '+7 914 402-79-97';
const PHONE_HREF = 'tel:+79144027997';
const EMAIL = 'fin_direkt@mail.ru';
const ADDRESS = 'Хабаровск, ул. Дзержинского, 65, оф. 1313';
const WHATSAPP = 'https://wa.me/79144027997';

const BASE = '/las-vegas';
const IMG = {
  leaf: `${BASE}/images/_.jpeg`,
  hero: `${BASE}/images/Rasschitat_ploshchad.jpg`,
  office: `${BASE}/images/obzor-klassov-ofisov.jpg`,
};

const NAV = [
  ['#services', 'Услуги'],
  ['#pricing', 'Цены'],
  ['#process', 'Порядок'],
  ['#contact', 'Контакты'],
];

const SERVICES = [
  ['Бухгалтерия под ключ', 'Первичные документы, отражение операций, сверки — весь учёт на нашей стороне.'],
  ['Нулевая отчётность', 'Подготовка и сдача нулевой декларации за 500 ₽ — быстро и в срок.'],
  ['Регистрация ООО и ИП', 'Подготовим документы и подадим на регистрацию без ваших походов в налоговую.'],
  ['Налоги и отчётность', 'Декларации, страховые взносы, 2-НДФЛ и 6-НДФЛ, бухгалтерская отчётность.'],
  ['Кадровый учёт', 'Трудовые договоры, приказы, зарплатные ведомости — всё по правилам.'],
  ['Консультации', 'Режимы налогообложения, 1С, спорные ситуации — объясним простым языком.'],
];

const PRICES = [
  ['до 10', '1 500', '1 500', '2 000'],
  ['до 20', '3 000', '3 000', '4 000'],
  ['до 30', '4 000', '4 000', '5 000'],
  ['до 50', '5 000', '5 000', '7 000'],
  ['до 100', '9 000', '9 000', '12 000'],
  ['100+', 'договорная', 'договорная', 'договорная'],
];

const PROCESS = [
  ['Заявка', 'Звонок или форма — обсуждаем вашу ситуацию и задачи.'],
  ['Расчёт', 'Называем точную цену до начала работы. Без скрытых платежей.'],
  ['Ведение', 'Берём учёт на себя: документы, отчётность, госорганы.'],
  ['Отчёт', 'Каждый месяц — понятный отчёт о сделанном.'],
];

const LEAD_OPTIONS = [
  'Сдать нулёвку — 500 ₽',
  'Скидка 50 % на обслуживание',
  'Регистрация ООО / ИП',
  'Консультация',
  'Другое',
];

export default function HomePage() {
  const [form, setForm] = useState({ name: '', phone: '', service: LEAD_OPTIONS[0] });
  const [sent, setSent] = useState(false);

  return (
    <div className="page">
      <style>{STYLES}</style>

      <header className="header">
        <div className="wrap header-row">
          <a className="logo" href="#top">
            <img src={IMG.leaf} alt="Бухгалтерр 27" width={40} height={40} />
            <span>БУХГАЛТЕРР&nbsp;27</span>
          </a>
          <nav className="nav">
            {NAV.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
          </nav>
          <a className="phone" href={PHONE_HREF}>{PHONE}</a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="kicker">Бухгалтерские услуги · Хабаровск</p>
              <h1>Бухгалтерия под ключ — вовремя и без штрафов</h1>
              <p className="lead">
                Ведём учёт и сдаём отчётность за ИП и ООО на любом налоговом режиме.
                Вы занимаетесь делом — мы бумагами.
              </p>
              <div className="actions">
                <a className="btn solid" href="#contact">Оставить заявку</a>
                <a className="btn line" href={PHONE_HREF}>{PHONE}</a>
              </div>
              <p className="tiny">Нулевая отчётность — 500 ₽ · Первая встреча — бесплатно</p>
            </div>
            <div className="hero-media">
              <img src={IMG.hero} alt="Бухгалтерский учёт" />
            </div>
          </div>
        </section>

        <section id="services" className="block">
          <div className="wrap">
            <h2>Услуги</h2>
            <div className="grid6">
              {SERVICES.map(([t, d]) => (
                <div className="tile" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="block dark">
          <div className="wrap">
            <h2>Стоимость, ₽ в месяц</h2>
            <p className="sub">Зависит от числа операций и режима налогообложения. Точный расчёт — у специалиста.</p>
            <div className="scroll-x">
              <table>
                <thead>
                  <tr><th>Операций / мес.</th><th>УСН 6%</th><th>УСН 15%</th><th>ОСНО</th></tr>
                </thead>
                <tbody>
                  {PRICES.map(r => (
                    <tr key={r[0]}>
                      {r.map((c, i) => <td key={i}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="process" className="block">
          <div className="wrap">
            <h2>Как начинается работа</h2>
            <div className="steps">
              {PROCESS.map(([t, d], i) => (
                <div className="step" key={t}>
                  <span className="num">{i + 1}</span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="block contact">
          <div className="wrap cols">
            <div>
              <h2>Свяжитесь с нами</h2>
              <p className="sub">Ответим на вопросы и посчитаем точную стоимость вашей бухгалтерии.</p>
              <div className="contacts">
                <a className="big" href={PHONE_HREF}>{PHONE}</a>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <a href={WHATSAPP} target="_blank" rel="noreferrer">Написать в WhatsApp</a>
                <p>{ADDRESS}</p>
              </div>
            </div>
            <div className="panel">
              {sent ? (
                <p className="done">Заявка принята. Мы перезвоним вам в рабочее время.</p>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <label>Имя
                    <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Как к вам обращаться" />
                  </label>
                  <label>Телефон
                    <input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+7 ..." />
                  </label>
                  <label>Что нужно
                    <select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
                      {LEAD_OPTIONS.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </label>
                  <button className="btn solid full" type="submit">Отправить</button>
                  <p className="tiny">Отправляя форму, вы соглашаетесь на обработку персональных данных.</p>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap foot-row">
          <span className="foot-brand">БУХГАЛТЕРР 27</span>
          <span>{ADDRESS}</span>
          <a href={PHONE_HREF}>{PHONE}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

const STYLES = `
.page{
  --bg:#faf9f7; --card:#ffffff; --ink:#1d2125; --soft:#62696f;
  --line:#e6e3de; --accent:#b5362a; --accent-ink:#8f2a20; --dark:#20262b;
  font-family:-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;
  background:var(--bg); color:var(--ink); line-height:1.55;
}
.page *{box-sizing:border-box}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
h1,h2,h3{line-height:1.25;margin:0}

.header{position:sticky;top:0;z-index:30;background:rgba(250,249,247,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.header-row{display:flex;align-items:center;gap:24px;height:60px}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.05em;color:var(--ink);text-decoration:none;font-size:15px}
.logo img{border-radius:50%;display:block}
.nav{display:flex;gap:18px;margin-left:auto}
.nav a{color:var(--soft);text-decoration:none;font-size:14px}
.nav a:hover{color:var(--accent)}
.phone{font-weight:600;color:var(--ink);text-decoration:none;font-size:14px;white-space:nowrap}
@media(max-width:720px){.nav{display:none}}

.hero{padding:64px 0 56px}
.hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:center}
.kicker{text-transform:uppercase;letter-spacing:.12em;font-size:12px;color:var(--accent);font-weight:600;margin:0 0 12px}
.hero h1{font-size:clamp(28px,4.5vw,44px);font-weight:800;letter-spacing:-.01em;margin-bottom:16px}
.lead{font-size:17px;color:var(--soft);margin:0 0 24px;max-width:440px}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.tiny{font-size:13px;color:var(--soft);margin:0}
.hero-media img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;display:block}
@media(max-width:820px){.hero-grid{grid-template-columns:1fr}.hero{padding:40px 0}}

.btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 24px;border-radius:8px;font-size:15px;font-weight:600;text-decoration:none;border:1px solid transparent;cursor:pointer;font-family:inherit;transition:background .15s,color .15s}
.btn.solid{background:var(--accent);color:#fff}
.btn.solid:hover{background:var(--accent-ink)}
.btn.line{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.line:hover{border-color:var(--ink)}
.btn.full{width:100%}

.block{padding:56px 0}
.block.dark{background:var(--dark);color:#f2f0ec}
.block h2{font-size:clamp(22px,3vw,30px);font-weight:800;margin-bottom:8px}
.sub{color:var(--soft);margin:0 0 28px;max-width:560px}
.dark .sub{color:#a9b0b6}

.grid6{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:900px){.grid6{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.grid6{grid-template-columns:1fr}}
.tile{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:20px}
.tile h3{font-size:16px;margin-bottom:8px}
.tile p{margin:0;font-size:14px;color:var(--soft)}

.scroll-x{overflow-x:auto}
table{width:100%;border-collapse:collapse;background:var(--card);color:var(--ink);border-radius:10px;overflow:hidden;font-size:14px}
th,td{padding:12px 16px;text-align:left;border-bottom:1px solid var(--line)}
th{background:#2c333a;color:#fff;font-weight:600;white-space:nowrap}
tbody tr:last-child td{border-bottom:none}
td:first-child{font-weight:600;white-space:nowrap}

.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
@media(max-width:900px){.steps{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.steps{grid-template-columns:1fr}}
.step{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:20px;display:flex;gap:14px}
.num{flex:0 0 34px;height:34px;border-radius:50%;background:var(--accent);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:15px}
.step h3{font-size:15px;margin-bottom:5px}
.step p{margin:0;font-size:13.5px;color:var(--soft)}

.contact{background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.cols{display:grid;grid-template-columns:1fr 380px;gap:40px;align-items:start}
@media(max-width:820px){.cols{grid-template-columns:1fr}}
.contacts{display:grid;gap:10px;margin-top:8px}
.contacts a{color:var(--ink);text-decoration:none;font-size:15px}
.contacts a:hover{color:var(--accent)}
.contacts a.big{font-size:22px;font-weight:700}
.contacts p{margin:0;color:var(--soft);font-size:14px}
.panel{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:24px}
.panel form{display:grid;gap:14px}
.panel label{display:grid;gap:6px;font-size:13px;color:var(--soft);font-weight:600}
.panel input,.panel select{font:inherit;font-size:15px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;background:#fff;color:var(--ink)}
.panel input:focus,.panel select:focus{outline:2px solid var(--accent);outline-offset:-1px;border-color:var(--accent)}
.done{margin:0;font-size:16px;line-height:1.6}

.footer{background:var(--dark);color:#c8cdd2;padding:28px 0;font-size:13px}
.foot-row{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
.foot-brand{color:#fff;font-weight:700;letter-spacing:.05em}
.foot-row a{color:#c8cdd2;text-decoration:none}
.foot-row a:hover{color:#fff}
.foot-row span:last-child{margin-left:auto}
@media(max-width:600px){.foot-row span:last-child{margin-left:0}}
`;

export { STYLES };