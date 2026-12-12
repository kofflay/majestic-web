'use client';

import { useEffect, useState } from 'react';

const PHONE = '+7 914 402-79-97';
const PHONE_HREF = 'tel:+79144027997';
const EMAIL = 'fin_direkt@mail.ru';
const ADDRESS = 'г. Хабаровск, ул. Дзержинского, 65, оф. 1313';
const WHATSAPP = 'https://wa.me/79144027997';

const NAV = [
  ['#services', 'Услуги'],
  ['#pricing', 'Тарифы'],
  ['#about', 'О нас'],
  ['#faq', 'Вопросы'],
  ['#contacts', 'Контакты'],
];

const SERVICES = [
  ['Бухгалтерия под ключ', 'Первичные документы, отражение операций, сверки — весь учёт на нашей стороне.'],
  ['Нулевая отчётность', 'Подготовка и сдача нулевой декларации — быстро и в срок.'],
  ['Расчёт зарплаты и кадры', 'Расчёт зарплаты, отпускных и больничных, кадровое делопроизводство.'],
  ['Восстановление учёта', 'Восстановим учёт за любой период, подготовим декларации за прошлые годы.'],
  ['Консультации', 'Ответим на вопросы по учёту, налогам и отчётности. Первая встреча — бесплатно.'],
  ['Индивидуальные задачи', 'Опишите вашу ситуацию — предложим решение и назовём точную стоимость.'],
];

const PLANS = [
  {
    name: 'Нулевая отчётность',
    price: '500 ₽',
    per: '/декларация',
    featured: false,
    points: ['Подготовка нулевой декларации', 'Сдача в налоговую в срок', 'Расчёт и напоминания о налогах'],
  },
  {
    name: 'Бухгалтерия под ключ',
    price: 'по запросу',
    per: '',
    featured: true,
    points: [
      'Первичные документы и отражение операций',
      'Вся отчётность в срок',
      'Сверки с налоговой',
      'Расчёт зарплаты (опционально)',
      'Точная цена фиксируется до начала работы',
    ],
  },
  {
    name: 'Консультация',
    price: 'бесплатно',
    per: '',
    featured: false,
    points: ['Первая встреча — бесплатно', 'Разбор вашей ситуации', 'Предложение по ведению учёта', 'Расчёт стоимости на месте'],
  },
];

const FEATURES = [
  ['Начало работы', 'Первая встреча — бесплатно. Назваем точную цену до начала работы, без скрытых платежей. Нулевая отчётность — 500 ₽.'],
  ['Конфиденциальность', 'Персональные данные обрабатываются строго по 152-ФЗ, политика обработки опубликована на сайте.'],
  ['Прозрачные цены', 'Стоимость фиксируется до начала работы. Никаких скрытых платежей и доплат по факту.'],
  ['Всё онлайн', 'Связь по телефону и WhatsApp, работаем с клиентами из Хабаровска и всего Дальнего Востока.'],
];

const FAQ = [
  ['Что нужно, чтобы начать работу?', 'Позвоните нам или оставьте заявку на сайте. Первая встреча бесплатная — обсудим задачи и назовём точную стоимость.'],
  ['Сколько стоит нулевая отчётность?', 'Подготовка и сдача нулевой декларации — 500 ₽.'],
  ['Можно ли перейти к вам в середине года?', 'Да, достаточно оставить заявку — обсудим текущее состояние учёта и возьмём всё на себя.'],
  ['Как обеспечивается защита моих данных?', 'Мы обрабатываем персональные данные строго в соответствии с ФЗ-152 «О персональных данных». Политика обработки опубликована на сайте.'],
];

const SERVICE_OPTIONS = [
  'Бухгалтерия под ключ',
  'Нулевая отчётность',
  'Расчёт зарплаты и кадры',
  'Восстановление учёта',
  'Консультации',
  'Индивидуальные задачи',
];

const PRIVACY_HREF = '/las-vegas/privacy/';

export default function HomePage() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', company: '',
    service: SERVICE_OPTIONS[0], message: '', consent: false,
  });
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Плашка согласия (152-ФЗ + cookie)
    const banner = document.getElementById('consent-banner');
    const KEY = 'fp_consent';
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) banner.classList.add('hidden');
    const hide = () => banner.classList.add('hidden');
    const accept = () => { try { localStorage.setItem(KEY, 'all'); } catch (e) {} hide(); };
    const decline = () => { try { localStorage.setItem(KEY, 'necessary'); } catch (e) {} hide(); };
    document.getElementById('consent-accept').addEventListener('click', accept);
    document.getElementById('consent-decline').addEventListener('click', decline);

    // Мобильное меню
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const toggle = () => nav.classList.toggle('open');
    const closeNav = (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); };
    burger.addEventListener('click', toggle);
    nav.addEventListener('click', closeNav);

    // Маска телефона
    const phoneInput = document.getElementById('phone');
    const mask = () => {
      let d = phoneInput.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      let out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ')';
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      phoneInput.value = out;
    };
    phoneInput.addEventListener('input', mask);

    // Кнопки тарифов подставляют услугу в форму
    const planBtns = Array.from(document.querySelectorAll('[data-plan]'));
    const onPlan = (e) => {
      const btn = e.currentTarget;
      const match = SERVICE_OPTIONS.find((o) => o.indexOf(btn.dataset.plan) !== -1);
      if (match) setForm((f) => ({ ...f, service: match }));
    };
    planBtns.forEach((b) => b.addEventListener('click', onPlan));

    return () => {
      document.getElementById('consent-accept').removeEventListener('click', accept);
      document.getElementById('consent-decline').removeEventListener('click', decline);
      burger.removeEventListener('click', toggle);
      nav.removeEventListener('click', closeNav);
      phoneInput.removeEventListener('input', mask);
      planBtns.forEach((b) => b.removeEventListener('click', onPlan));
    };
  }, []);

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: k === 'consent' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ kind: '', text: '' });
    if (form.name.trim().length < 2) return setStatus({ kind: 'err', text: 'Укажите имя (минимум 2 символа)' });
    if (form.phone.replace(/\D/g, '').length !== 11) return setStatus({ kind: 'err', text: 'Введите корректный телефон' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setStatus({ kind: 'err', text: 'Введите корректный e-mail' });
    if (!form.consent) return setStatus({ kind: 'err', text: 'Необходимо согласие на обработку персональных данных' });

    setSending(true);
    try {
      const res = await fetch('/las-vegas/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setForm({ name: '', phone: '', email: '', company: '', service: SERVICE_OPTIONS[0], message: '', consent: false });
        setStatus({ kind: 'ok', text: 'Заявка отправлена! Копия письма отправлена на ' + data.sentTo + '. Мы свяжемся с вами в ближайшее время.' });
      } else {
        setStatus({ kind: 'err', text: data.error ? 'Ошибка: ' + data.error : 'Ошибка отправки. Попробуйте позже или позвоните нам.' });
      }
    } catch (err) {
      setStatus({ kind: 'err', text: 'Ошибка сети. Попробуйте позже или позвоните нам.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      {/* Плашка согласия на обработку данных и cookies (152-ФЗ) */}
      <div id="consent-banner" className="consent-banner" role="dialog" aria-label="Согласие на обработку персональных данных">
        <div className="consent-inner">
          <p>
            Мы используем файлы cookie и обрабатываем персональные данные (имя, телефон, e-mail),
            которые вы оставляете в формах сайта, в соответствии с{' '}
            <a href={PRIVACY_HREF} target="_blank">Политикой обработки персональных данных</a>{' '}
            и Федеральным законом №152-ФЗ «О персональных данных». Продолжая пользоваться сайтом
            или отправляя заявку, вы <strong>даёте согласие на обработку своих персональных данных</strong>.
          </p>
          <div className="consent-actions">
            <button id="consent-accept" className="btn btn-primary">Принять и закрыть</button>
            <button id="consent-decline" className="btn btn-ghost">Только необходимое</button>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <a href="/las-vegas/" className="logo">
            <img src="/las-vegas/images/_.jpeg" alt="БУХГАЛТЕРР 27" className="logo-img" />
            <span>БУХГАЛТЕРР&nbsp;27</span>
          </a>
          <nav className="nav" id="nav">
            {NAV.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
          </nav>
          <div className="header-actions">
            <a href={PHONE_HREF} className="header-phone">{PHONE}</a>
            <a href="#request" className="btn btn-primary btn-sm">Оставить заявку</a>
            <button className="burger" id="burger" aria-label="Меню">☰</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-text">
              <span className="badge">Хабаровск · Дальний Восток · онлайн</span>
              <h1>Бухгалтерия под ключ <br />для вашего бизнеса</h1>
              <p className="lead">
                Берём на себя отчётность, налоги и зарплату. Первая встреча — бесплатно,
                точную цену называем до начала работы, без скрытых платежей.
              </p>
              <div className="hero-cta">
                <a href="#request" className="btn btn-primary btn-lg">Получить расчёт стоимости</a>
                <a href="#pricing" className="btn btn-ghost btn-lg">Смотреть тарифы</a>
              </div>
              <ul className="hero-points">
                <li>Первая встреча — бесплатно</li>
                <li>Нулевая отчётность — 500 ₽</li>
                <li>Хабаровск и Дальний Восток</li>
              </ul>
            </div>
            <div className="hero-stats">
              <div className="stat"><b>500 ₽</b><span>нулевая отчётность</span></div>
              <div className="stat"><b>Бесплатно</b><span>первая встреча</span></div>
              <div className="stat"><b>Хабаровск</b><span>и весь Дальний Восток</span></div>
              <div className="stat"><b>ИП и ООО</b><span>все системы налогообложения</span></div>
            </div>
          </div>
        </section>

        <section className="section" id="services">
          <div className="container">
            <h2>Наши услуги</h2>
            <p className="section-sub">Бухгалтерское, налоговое и кадровое сопровождение для ИП и ООО</p>
            <div className="cards">
              {SERVICES.map(([t, d]) => (
                <article className="card" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-alt" id="pricing">
          <div className="container">
            <h2>Тарифы</h2>
            <p className="section-sub">Прозрачные цены без скрытых платежей. Итоговая стоимость зависит от объёма задач — назовём точную цену до начала работы.</p>
            <div className="cards pricing-cards">
              {PLANS.map((p) => (
                <article className={'card pricing-card' + (p.featured ? ' featured' : '')} key={p.name}>
                  {p.featured && <span className="ribbon">Популярный</span>}
                  <h3>{p.name}</h3>
                  <p className="price">{p.price}{p.per && <span>{p.per}</span>}</p>
                  <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  <a href="#request" className={'btn ' + (p.featured ? 'btn-primary' : 'btn-ghost')} data-plan={p.name}>Выбрать</a>
                </article>
              ))}
            </div>
            <p className="pricing-note">Нужен индивидуальный расчёт? Оставьте заявку или позвоните: {PHONE}.</p>
          </div>
        </section>

        <section className="section" id="about">
          <div className="container">
            <h2>Почему нам доверяют</h2>
            <div className="features">
              {FEATURES.map(([t, d]) => (
                <div className="feature" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-alt" id="faq">
          <div className="container faq-container">
            <h2>Частые вопросы</h2>
            {FAQ.map(([q, a]) => (
              <details className="faq" key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section" id="request">
          <div className="container form-container">
            <h2>Оставьте заявку</h2>
            <p className="section-sub">Рассчитаем стоимость и бесплатно проконсультируем. Оставьте заявку или позвоните: {PHONE}.</p>
            <form className="form" onSubmit={submit} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">Ваше имя <span className="req">*</span></label>
                  <input type="text" id="name" value={form.name} onChange={set('name')} placeholder="Иван Иванов" />
                </div>
                <div className="field">
                  <label htmlFor="phone">Телефон <span className="req">*</span></label>
                  <input type="tel" id="phone" value={form.phone} onChange={set('phone')} placeholder="+7 (___) ___-__-__" autoComplete="tel" />
                </div>
                <div className="field">
                  <label htmlFor="email">E-mail <span className="req">*</span></label>
                  <input type="email" id="email" value={form.email} onChange={set('email')} placeholder="you@company.ru" autoComplete="email" />
                </div>
                <div className="field">
                  <label htmlFor="company">Компания / ИП</label>
                  <input type="text" id="company" value={form.company} onChange={set('company')} placeholder="ООО «Ромашка»" />
                </div>
                <div className="field">
                  <label htmlFor="service">Интересующая услуга</label>
                  <select id="service" value={form.service} onChange={set('service')}>
                    {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="message">Комментарий</label>
                  <textarea id="message" rows="3" value={form.message} onChange={set('message')} placeholder="Коротко опишите задачу" />
                </div>
              </div>
              <label className="checkbox">
                <input type="checkbox" checked={form.consent} onChange={set('consent')} />
                <span>
                  Я даю <a href={PRIVACY_HREF} target="_blank">согласие на обработку моих персональных данных</a> (ФЗ-152)
                  и согласен с <a href={PRIVACY_HREF} target="_blank">политикой конфиденциальности</a>. <span className="req">*</span>
                </span>
              </label>
              <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
                {sending ? 'Отправляем…' : 'Отправить заявку'}
              </button>
              {status.text && (
                <div className={'form-status ' + status.kind} role="status">{status.text}</div>
              )}
            </form>
          </div>
        </section>

        <section className="section section-alt" id="contacts">
          <div className="container">
            <h2>Контакты</h2>
            <div className="cards contact-cards">
              <div className="card">
                <h3>Телефон</h3>
                <p><a href={PHONE_HREF}>{PHONE}</a><br />WhatsApp: <a href={WHATSAPP} target="_blank" rel="noopener">wa.me/79144027997</a></p>
              </div>
              <div className="card">
                <h3>E-mail</h3>
                <p><a href={'mailto:' + EMAIL}>{EMAIL}</a></p>
              </div>
              <div className="card">
                <h3>Адрес</h3>
                <p>{ADDRESS}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <b>БУХГАЛТЕРР 27</b><br />
            Бухгалтерские услуги, Хабаровск<br />
            ул. Дзержинского, 65, оф. 1313
          </div>
          <div>
            <a href={PHONE_HREF}>{PHONE}</a><br />
            <a href={'mailto:' + EMAIL}>{EMAIL}</a><br />
            <a href={WHATSAPP} target="_blank" rel="noopener">WhatsApp</a>
          </div>
          <div>
            <a href={PRIVACY_HREF}>Политика обработки ПД</a><br />
            <a href={PRIVACY_HREF}>Согласие на обработку ПД</a>
          </div>
        </div>
        <div className="container footer-bottom">
          © 2026 БУХГАЛТЕРР 27. Все права защищены. Информация на сайте не является публичной офертой.
        </div>
      </footer>
    </div>
  );
}
