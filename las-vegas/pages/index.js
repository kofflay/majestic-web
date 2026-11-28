import Head from 'next/head';
import { useState } from 'react';

const services = [
  { n: '01', title: 'Бухгалтерский учёт', text: 'Ведём учёт целиком: от первичных документов до закрытия месяца. Вы занимаетесь бизнесом, мы — цифрами.', icon: '▤' },
  { n: '02', title: 'Налоги и отчётность', text: 'Следим за сроками, готовим и отправляем отчётность. Заранее предупреждаем о важных изменениях и платежах.', icon: '◫' },
  { n: '03', title: 'Зарплата и кадры', text: 'Начисления, отпуска, больничные и кадровые документы. Всё аккуратно, вовремя и без таблиц на коленке.', icon: '⌘' },
  { n: '04', title: 'Финансовый контроль', text: 'Показываем реальную картину бизнеса: движение денег, расходы, прибыль и точки роста.', icon: '↗' },
];

const plans = [
  { name: 'Старт', price: 'от 7 900 ₽', desc: 'Для ИП и небольших проектов', features: ['До 30 операций в месяц', 'Учёт и налоговые платежи', 'Подготовка отчётности', 'Поддержка в чате'], featured: false },
  { name: 'Бизнес', price: 'от 14 900 ₽', desc: 'Для растущей компании', features: ['До 100 операций в месяц', 'Полный бухгалтерский учёт', 'Зарплата до 5 сотрудников', 'Сверки и контроль налогов', 'Персональный бухгалтер'], featured: true },
  { name: 'Партнёр', price: 'от 27 900 ₽', desc: 'Для сложных процессов и команд', features: ['Индивидуальный объём операций', 'Учёт нескольких направлений', 'Зарплата и кадровый блок', 'Управленческая отчётность', 'Приоритетная поддержка'], featured: false },
];

const faqs = [
  ['С какими системами налогообложения работаете?', 'Работаем с УСН, патентом, ОСНО и другими распространёнными режимами. Сначала разбираемся в вашей ситуации и предлагаем подходящий формат сопровождения.'],
  ['Можно ли передать вам уже работающую бухгалтерию?', 'Да. Проведём первичный аудит, проверим состояние учёта и поможем организовать передачу дел без потери документов и контекста.'],
  ['Как формируется стоимость?', 'На цену влияют форма бизнеса, режим налогообложения, количество операций, сотрудники и дополнительные задачи. Точную стоимость фиксируем после короткого знакомства.'],
  ['Нужно ли приезжать в офис?', 'Нет. Большинство процессов организуем удалённо: документы, вопросы и отчёты доступны онлайн. При необходимости согласуем личную встречу.'],
];

function Arrow({ light = false }) {
  return <span className={light ? 'arrow arrow-light' : 'arrow'} aria-hidden="true">↗</span>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sent, setSent] = useState(false);

  function submitLead(event) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <>
      <Head>
        <title>Ledgerly — бухгалтерия, которая держит бизнес в порядке</title>
        <meta name="description" content="Бухгалтерское сопровождение для ИП и компаний. Учёт, налоги, отчётность, зарплата и финансовый контроль." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header className="header">
        <a className="brand" href="#top" aria-label="Ledgerly — на главную">
          <span className="brand-mark"><i /><i /><i /></span>
          <span>ledgerly<span className="brand-dot">.</span></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Открыть меню" aria-expanded={menuOpen}>
          <span /><span />
        </button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Услуги</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>О нас</a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>Стоимость</a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>Вопросы</a>
        </nav>
        <a className="header-cta" href="#contact">Обсудить задачу <Arrow /></a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> БУХГАЛТЕРИЯ ДЛЯ ТЕХ, КТО ДЕЛАЕТ ДЕЛО</div>
            <h1>Порядок<br />в цифрах.<br /><em>Свобода</em> в бизнесе.</h1>
            <p className="hero-text">Берём бухгалтерию на себя, чтобы вы могли сосредоточиться на том, что действительно двигает ваш бизнес вперёд.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#contact">Обсудить сотрудничество <Arrow light /></a>
              <a className="text-link" href="#services">Что мы делаем <span>↓</span></a>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack"><span>А</span><span>М</span><span>Е</span><b>+</b></div>
              <div><strong>Ваш спокойный тыл</strong><small>Учёт, которому можно доверять</small></div>
            </div>
          </div>

          <div className="hero-art" aria-label="Иллюстрация финансового отчёта">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-caption">ФИНАНСЫ ПОД КОНТРОЛЕМ <span>↗</span></div>
            <div className="report-card">
              <div className="report-top"><span>LEDGERLY / ОТЧЁТ 01</span><span className="report-status"><i /> АКТИВЕН</span></div>
              <div className="report-label">Денежный поток</div>
              <div className="report-amount">₽ 2 840 500</div>
              <div className="report-change">↗ 12,8% <span>к прошлому месяцу</span></div>
              <div className="chart">
                <div className="chart-grid"><i /><i /><i /></div>
                {[34,49,42,61,55,72,65,84,76,94,82,100].map((h,i) => <span key={i} style={{height: h + '%'}} className={i===11 ? 'bar bar-active' : 'bar'} />)}
              </div>
              <div className="chart-months"><span>ЯНВ</span><span>ФЕВ</span><span>МАР</span><span>АПР</span><span>МАЙ</span><span>ИЮН</span></div>
              <div className="report-bottom"><span>ОТЧЁТ ОБНОВЛЁН</span><strong>Сегодня, 09:41</strong></div>
            </div>
            <div className="floating-note"><span className="note-icon">✓</span><span><strong>Всё под контролем</strong><small>Отчётность сдана вовремя</small></span></div>
            <div className="art-index">01 <span>—</span> 04</div>
          </div>
          <div className="hero-bottom"><span>ПОНЯТНЫЕ ЦИФРЫ. ПРЕДСКАЗУЕМЫЙ РЕЗУЛЬТАТ.</span><span>ЛИСТАЙТЕ, ЧТОБЫ УЗНАТЬ БОЛЬШЕ ↓</span></div>
        </section>

        <section className="metrics" id="about">
          <div className="metric-intro"><span className="section-kicker">01 / НАШ ПОДХОД</span><p>Хорошая бухгалтерия незаметна. Вы просто знаете, что всё <em>в порядке.</em></p></div>
          <div className="metric"><strong>24/7</strong><span>Доступ к документам<br />и важным данным</span></div>
          <div className="metric"><strong>1:1</strong><span>Персональный подход<br />к каждому бизнесу</span></div>
          <div className="metric"><strong>0</strong><span>Неприятных сюрпризов<br />из-за забытых сроков</span></div>
        </section>

        <section className="services section-pad" id="services">
          <div className="section-head">
            <div><span className="section-kicker">02 / ЧЕМ ПОМОЖЕМ</span><h2>Всё важное.<br /><em>В одних руках.</em></h2></div>
            <p>Не просто сдаём отчёты. Выстраиваем систему, в которой финансы работают на ваш бизнес, а не наоборот.</p>
          </div>
          <div className="service-grid">
            {services.map(item => <article className="service-card" key={item.n}>
              <div className="service-card-top"><span>{item.n} / 04</span><span className="service-icon">{item.icon}</span></div>
              <h3>{item.title}</h3><p>{item.text}</p>
              <a href="#contact" aria-label={'Обсудить услугу: ' + item.title}><Arrow /></a>
            </article>)}
          </div>
        </section>

        <section className="manifesto">
          <div className="manifesto-left"><span className="section-kicker">03 / ПОЧЕМУ LEDGERLY</span><div className="manifesto-stamp">L<span>.</span></div><span className="manifesto-small">LESS PAPERWORK<br />MORE PROGRESS</span></div>
          <div className="manifesto-copy"><h2>Мы за бизнес,<br />а не за <em>бумажки.</em></h2><p>Объясняем сложное человеческим языком, не прячемся за терминами и всегда держим вас в курсе. У вас есть вопрос — у нас есть понятный ответ.</p><a className="manifesto-link" href="#contact">Познакомиться поближе <Arrow light /></a></div>
        </section>

        <section className="process section-pad">
          <div className="section-head">
            <div><span className="section-kicker">04 / КАК НАЧАТЬ</span><h2>Четыре шага<br /><em>к спокойствию.</em></h2></div>
            <p>Без бесконечных согласований и сложного онбординга. Разберёмся в процессах и возьмём работу на себя.</p>
          </div>
          <div className="steps">
            <div className="step"><span>01</span><h3>Знакомимся</h3><p>Узнаём, как устроен ваш бизнес и что сейчас важно.</p></div>
            <div className="step"><span>02</span><h3>Разбираемся</h3><p>Изучаем учёт, документы и текущие задачи.</p></div>
            <div className="step"><span>03</span><h3>Настраиваем</h3><p>Согласуем план и аккуратно принимаем дела.</p></div>
            <div className="step"><span>04</span><h3>Работаем</h3><p>Ведём учёт, следим за сроками и остаёмся на связи.</p></div>
          </div>
        </section>

        <section className="pricing section-pad" id="pricing">
          <div className="section-head">
            <div><span className="section-kicker">05 / ПРОЗРАЧНАЯ СТОИМОСТЬ</span><h2>Подходящий<br /><em>масштаб.</em></h2></div>
            <p>Начните с нужного объёма. Если бизнес вырастет, мы спокойно масштабируем сопровождение вместе с ним.</p>
          </div>
          <div className="pricing-grid">
            {plans.map(plan => <article className={plan.featured ? 'price-card price-featured' : 'price-card'} key={plan.name}>
              {plan.featured && <div className="popular">ВЫБОР КОМАНД</div>}
              <div className="plan-name">{plan.name}</div><p>{plan.desc}</p>
              <div className="plan-price">{plan.price}<small> / месяц</small></div>
              <div className="plan-rule" />
              <ul>{plan.features.map(feature => <li key={feature}><span>✓</span>{feature}</li>)}</ul>
              <a href="#contact" className={plan.featured ? 'button button-light' : 'button button-outline'}>Выбрать тариф <Arrow /></a>
            </article>)}
          </div>
          <p className="pricing-note">Стоимость ориентировочная. Финальная цена зависит от объёма операций и задач.</p>
        </section>

        <section className="faq section-pad" id="faq">
          <div className="faq-title"><span className="section-kicker">06 / FAQ</span><h2>Хороший вопрос.<br /><em>Есть ответ.</em></h2></div>
          <div className="faq-list">{faqs.map(([q,a],i) => <details key={q} className="faq-item"><summary><span className="faq-number">0{i+1}</span><strong>{q}</strong><i>+</i></summary><p>{a}</p></details>)}</div>
        </section>

        <section className="contact" id="contact">
          <div className="contact-copy"><span className="section-kicker">07 / ДАВАЙТЕ ОБСУДИМ</span><h2>Ваш бизнес<br />заслуживает<br /><em>порядка.</em></h2><p>Расскажите, чем занимаетесь. Мы предложим формат бухгалтерского сопровождения под ваши задачи.</p><div className="contact-aside"><span>LEDGERLY / НА СВЯЗИ</span><strong>Начнём с простого разговора.</strong></div></div>
          <form className="contact-form" onSubmit={submitLead}>
            <div className="form-top"><span>НОВАЯ ЗАЯВКА</span><span>01 — 03</span></div>
            <label>Как к вам обращаться<input required name="name" placeholder="Ваше имя" /></label>
            <label>Номер телефона или Telegram<input required name="contact" placeholder="+7 900 000-00-00 / @username" /></label>
            <label>Расскажите о бизнесе<select name="business" defaultValue=""><option value="" disabled>Выберите вариант</option><option>ИП без сотрудников</option><option>ИП с сотрудниками</option><option>ООО</option><option>Пока планирую запуск</option><option>Другое</option></select></label>
            <label>Что сейчас актуально?<textarea name="message" rows="3" placeholder="Пара слов о вашей задаче (необязательно)" /></label>
            <button className="button button-dark form-submit" type="submit">Отправить заявку <Arrow light /></button>
            {sent && <p className="form-feedback" role="status">Демо-форма заполнена. Для приёма реальных заявок осталось подключить CRM или API.</p>}
            <small className="form-legal">Нажимая кнопку, вы соглашаетесь на обработку персональных данных.</small>
          </form>
        </section>
      </main>

      <footer className="footer">
        <a className="brand brand-footer" href="#top"><span className="brand-mark"><i /><i /><i /></span><span>ledgerly<span className="brand-dot">.</span></span></a>
        <span className="footer-note">БУХГАЛТЕРИЯ, КОТОРАЯ ДЕРЖИТ БИЗНЕС В ПОРЯДКЕ.</span>
        <a href="#top" className="back-top">НАВЕРХ ↑</a>
        <span className="copyright">© 2026 LEDGERLY. ВСЕ ПРАВА ЗАЩИЩЕНЫ.</span>
      </footer>
    </>
  );
}
