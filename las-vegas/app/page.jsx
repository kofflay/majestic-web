'use client';

import { useEffect, useState } from 'react';

const PHONE = '+7 914 402-79-97';
const PHONE_HREF = 'tel:+79144027997';
const EMAIL = 'fin_direkt@mail.ru';
const ADDRESS = 'г. Хабаровск, ул. Дзержинского, 65, оф. 1313';
const WHATSAPP = 'https://wa.me/79144027997';

const LEGAL = {
  name: 'ООО «Лин Сити»',
  inn: '2724240233',
  ogrn: '1202700009038',
  regDate: '05.06.2020',
  legalAddress: '680009, Хабаровский край, г. Хабаровск, ул. Куйбышева, д. 34, офис 23',
  ceo: 'Клён Дмитрий Александрович',
};

const NAV = [
  ['#services', 'Услуги'],
  ['#pricing', 'Тарифы'],
  ['#faq', 'Вопросы'],
  ['#contacts', 'Контакты'],
];

const SERVICES = [
  ['Бухгалтерия под ключ', 'Первичные документы, отражение операций, сверки — весь учёт на нашей стороне.'],
  ['Нулевая отчётность', 'Подготовка и сдача нулевой декларации — быстро и в срок.'],
  ['Восстановление учёта', 'Восстановим учёт за любой период, подготовим декларации за прошлые годы.'],
  ['Расчёт зарплаты и кадры', 'Расчёт зарплаты, отпускных и больничных, кадровое делопроизводство.'],
  ['Регистрация ООО и ИП', 'Консультирование, подготовка документов, регистрация.'],
  ['Индивидуальные задачи', 'Опишите вашу ситуацию — предложим решение и назовём точную стоимость.'],
];

const TARIFFS = [
  { id: 'osn', label: 'ОСН', prices: [3500, 7000, 10000, 13000, 15000, 20000, 25000] },
  { id: 'usn6', label: 'УСН 6%', prices: [3000, 6000, 8500, 10000, 13000, 17000, 22000] },
  { id: 'usn15', label: 'УСН 15%', prices: [3000, 6000, 8500, 10000, 13000, 17000, 22000] },
  { id: 'usn-vat5', label: 'УСН + НДС (5%)', prices: [3500, 7000, 9000, 12000, 14000, 19000, 24000] },
];

const OPERATION_TIERS = [10, 20, 30, 50, 100, 150, 200].map((max) => ({
  max,
  label: 'до ' + max,
}));

const formatRubles = (amount) => new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
const FAQ = [
  ['Что нужно, чтобы начать работу?', 'Позвоните нам или оставьте заявку на сайте — обсудим задачи и назовём точную стоимость.'],
  ['Сколько стоит нулевая отчётность?', 'Подготовка и сдача нулевой декларации — 800 ₽.'],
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
const CONSENT_HREF = '/las-vegas/privacy/consent/';

export default function HomePage() {
  const [form, setForm] = useState({
    name: '', phone: '',
    service: SERVICE_OPTIONS[0], message: '', consent: false,
  });
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [sending, setSending] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [taxSystem, setTaxSystem] = useState('');
  const [operations, setOperations] = useState('');

  const openModal = (e) => {
    if (e) e.preventDefault();
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // Escape закрывает модалку, фокус trapped в диалоге, прокрутка страницы блокируется
  useEffect(() => {
    if (!modalOpen) return;
    const modal = document.querySelector('.modal');
    const overlay = document.querySelector('.modal-overlay');
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = 'hidden';

    const focusables = () => modal
      ? Array.from(modal.querySelectorAll('button, input, select, textarea, a[href]'))
        .filter((el) => !el.disabled)
      : [];
    const t = setTimeout(() => {
      const el = document.getElementById('name');
      if (el) el.focus();
    }, 50);

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        return;
      }
      if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, [modalOpen]);

  useEffect(() => {
    // Мобильное меню
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    if (!burger || !nav) return undefined;
    const toggle = () => nav.classList.toggle('open');
    const closeNav = (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); };
    burger.addEventListener('click', toggle);
    nav.addEventListener('click', closeNav);

    // Кнопки тарифов подставляют услугу в форму
    const planBtns = Array.from(document.querySelectorAll('[data-plan]'));
    const onPlan = (e) => {
      e.preventDefault();
      const btn = e.currentTarget;
      const match = SERVICE_OPTIONS.find((o) => o.indexOf(btn.dataset.plan) !== -1);
      if (match) setForm((f) => ({ ...f, service: match }));
      setModalOpen(true);
    };
    planBtns.forEach((b) => b.addEventListener('click', onPlan));

    return () => {
      burger.removeEventListener('click', toggle);
      nav.removeEventListener('click', closeNav);
      planBtns.forEach((b) => b.removeEventListener('click', onPlan));
    };
  }, []);

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: k === 'consent' ? e.target.checked : e.target.value }));

  const setPhone = (e) => {
    let digits = e.target.value.replace(/\D/g, '');
    if (digits[0] === '8') digits = '7' + digits.slice(1);
    if (digits[0] !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    let value = '+7';
    if (digits.length > 1) value += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) value += ')';
    if (digits.length > 4) value += ' ' + digits.slice(4, 7);
    if (digits.length > 7) value += '-' + digits.slice(7, 9);
    if (digits.length > 9) value += '-' + digits.slice(9, 11);
    setForm((f) => ({ ...f, phone: value }));
  };

  const selectedTariff = TARIFFS.find((tariff) => tariff.id === taxSystem);
  const operationCount = operations === '' ? NaN : Number(operations);
  const operationTier = Number.isInteger(operationCount) && operationCount > 0
    ? OPERATION_TIERS.find((tier) => operationCount <= tier.max)
    : undefined;
  const hasValidEstimate = Boolean(selectedTariff) && Number.isInteger(operationCount) && operationCount > 0;
  const isCustomRange = hasValidEstimate && operationCount > 200 && operationCount <= 400;
  const isOutsideTable = hasValidEstimate && operationCount > 400;

  const requestEstimate = (e) => {
    e.preventDefault();
    if (!hasValidEstimate) return;
    let priceNote = operationTier
      ? formatRubles(selectedTariff.prices[OPERATION_TIERS.indexOf(operationTier)]) + ' в месяц по тарифной сетке'
      : isCustomRange
        ? 'по договорённости для диапазона до 400 операций'
        : 'индивидуальный расчёт: объём больше 400 операций';
    const summary = 'Расчёт тарифа: ' + selectedTariff.label + ', ' + operationCount + ' операций в месяц; ' + priceNote + '.';
    setForm((f) => ({ ...f, service: 'Бухгалтерия под ключ', message: summary }));
    setModalOpen(true);
  };
  const submit = async (e) => {
    e.preventDefault();
    setStatus({ kind: '', text: '' });
    if (form.name.trim().length < 2) return setStatus({ kind: 'err', text: 'Укажите имя (минимум 2 символа)' });
    if (form.phone.replace(/\D/g, '').length !== 11) return setStatus({ kind: 'err', text: 'Введите корректный телефон' });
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
        setForm({ name: '', phone: '', service: SERVICE_OPTIONS[0], message: '', consent: false });
        setStatus({ kind: 'ok', text: 'Заявка отправлена! Мы свяжемся с вами в ближайшее время.' });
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
            <a href="#contacts" className="btn btn-primary btn-sm" onClick={openModal}>Оставить заявку</a>
            <button className="burger" id="burger" aria-label="Меню">☰</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-text">
              <h1>Бухгалтерия под ключ <br />для вашего бизнеса</h1>
              <p className="lead">
                Берём на себя отчётность, налоги и зарплату. Точную цену называем
                до начала работы, без скрытых платежей.
              </p>
              <div className="hero-cta">
                <a href="#contacts" className="btn btn-primary btn-lg" onClick={openModal}>Получить расчёт стоимости</a>
                <a href="#pricing" className="btn btn-ghost btn-lg">Смотреть тарифы</a>
              </div>
            </div>
            <div className="hero-stats">
              <div className="stat"><b>800 ₽</b><span>нулевая отчётность</span></div>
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
            <p className="section-sub">
              Выберите систему налогообложения и количество операций за месяц — калькулятор покажет стоимость бухгалтерского обслуживания в месяц.
            </p>

            <div className="tariff-calculator">
              <div className="tariff-controls">
                <div className="tariff-field">
                  <label htmlFor="tax-system">Система налогообложения</label>
                  <select id="tax-system" value={taxSystem} onChange={(e) => setTaxSystem(e.target.value)}>
                    <option value="">Выберите систему</option>
                    {TARIFFS.map((tariff) => <option key={tariff.id} value={tariff.id}>{tariff.label}</option>)}
                  </select>
                </div>
                <div className="tariff-field">
                  <label htmlFor="operations">Операций за месяц</label>
                  <input
                    id="operations"
                    type="number"
                    min="1"
                    max="100000"
                    step="1"
                    inputMode="numeric"
                    placeholder="Например, 25"
                    value={operations}
                    onChange={(e) => setOperations(e.target.value)}
                  />
                </div>
              </div>

              <div className="tariff-result" aria-live="polite" aria-atomic="true">
                {!hasValidEstimate ? (
                  <p className="tariff-result__prompt">Выберите систему и укажите число операций, чтобы увидеть расчёт.</p>
                ) : (
                  <>
                    <div className="tariff-result__copy">
                      <p className="tariff-result__label">Стоимость бухгалтерского обслуживания в месяц</p>
                      <p className="tariff-result__price">
                        {operationTier
                          ? formatRubles(selectedTariff.prices[OPERATION_TIERS.indexOf(operationTier)]) + ' / месяц'
                          : isCustomRange
                            ? 'По договорённости'
                            : 'Индивидуальный расчёт'}
                      </p>
                      <p className="tariff-result__detail">
                        {operationTier
                          ? selectedTariff.label + ' · ' + operationTier.label + ' операций'
                          : isCustomRange
                            ? selectedTariff.label + ' · от 201 до 400 операций'
                            : selectedTariff.label + ' · более 400 операций — объём не указан в сетке тарифов'}
                      </p>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={requestEstimate}>Оставить заявку</button>
                  </>
                )}
              </div>

              <p className="tariff-calculator__note">
                Для 201–400 операций стоимость согласуется индивидуально. Если не уверены в количестве операций, оставьте заявку — поможем уточнить расчёт.
              </p>
            </div>

            <details className="tariff-table-disclosure">
              <summary>Посмотреть всю тарифную сетку</summary>
              <div className="tariff-table-scroll">
                <table className="tariff-table">
                  <thead>
                    <tr>
                      <th scope="col">Операций за месяц</th>
                      {TARIFFS.map((tariff) => <th scope="col" key={tariff.id}>{tariff.label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {OPERATION_TIERS.map((tier, tierIndex) => (
                      <tr key={tier.max}>
                        <th scope="row">{tier.label}</th>
                        {TARIFFS.map((tariff) => (
                          <td key={tariff.id}>{formatRubles(tariff.prices[tierIndex])}</td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th scope="row">до 400</th>
                      <td colSpan="4">По договорённости</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>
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

        <section className="section" id="contacts">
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

      {/* Модальное окно заявки */}
      <div
        className={'modal-overlay' + (modalOpen ? ' open' : '')}
        onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        role="presentation"
      >
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" aria-label="Закрыть" onClick={closeModal}>×</button>
          <h2 id="modal-title">Получить расчёт стоимости</h2>
          <p className="modal-sub">Заполните форму — рассчитаем стоимость и проконсультируем.</p>
          <form className="form form-modal" onSubmit={submit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Ваше имя <span className="req">*</span></label>
                <input type="text" id="name" value={form.name} onChange={set('name')} placeholder="Иван Иванов" />
              </div>
              <div className="field">
                <label htmlFor="phone">Телефон <span className="req">*</span></label>
                <input type="tel" id="phone" value={form.phone} onChange={setPhone} placeholder="+7 (___) ___-__-__" autoComplete="tel" inputMode="tel" />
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
                Я даю согласие на обработку персональных данных для ответа на заявку.{' '}
                <a href={CONSENT_HREF} target="_blank" rel="noopener noreferrer">Текст согласия</a> ·{' '}
                <a href={PRIVACY_HREF} target="_blank" rel="noopener noreferrer">Политика обработки</a>. <span className="req">*</span>
              </span>
            </label>
            <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
              {sending ? 'Отправляем…' : 'Отправить заявку'}
            </button>
            {status.text && (
              <div className={'form-status ' + status.kind} role="status">{status.text}</div>
            )}
            <p className="modal-alt-contact">Или позвоните нам: <a href={PHONE_HREF}>{PHONE}</a></p>
          </form>
        </div>
      </div>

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
            <b>Реквизиты</b><br />
            {LEGAL.name}<br />
            ИНН {LEGAL.inn} · ОГРН {LEGAL.ogrn}<br />
            {LEGAL.legalAddress}
          </div>
          <div>
            <a href={PRIVACY_HREF}>Политика обработки ПД</a><br />
            <a href={CONSENT_HREF}>Согласие на обработку ПД</a>
          </div>
        </div>
        <div className="container footer-bottom">
          © 2026 БУХГАЛТЕРР 27 ({LEGAL.name}, ИНН {LEGAL.inn}, ОГРН {LEGAL.ogrn}, рег. {LEGAL.regDate}). Все права защищены. Информация на сайте не является публичной офертой.
        </div>
      </footer>
    </div>
  );
}
