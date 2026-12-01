import LeadForm from './lead-form';

const services = [
  {
    number: '01',
    tag: 'УЧЁТ',
    title: 'Бухгалтерское сопровождение',
    description: 'Первичные документы, отражение операций, сверки и регулярный порядок в учёте.',
  },
  {
    number: '02',
    tag: 'НАЛОГИ',
    title: 'Налоговый учёт',
    description: 'Помощь с текущими налоговыми задачами и контроль важных дат и обязательств.',
  },
  {
    number: '03',
    tag: 'ОТЧЁТНОСТЬ',
    title: 'Подготовка отчётности',
    description: 'Подготовка деклараций, расчётов и другой отчётности в рамках согласованного объёма работ.',
  },
  {
    number: '04',
    tag: 'КОМАНДА',
    title: 'Зарплата и кадры',
    description: 'Расчёт выплат сотрудникам и сопровождение кадровых документов по договорённости.',
  },
  {
    number: '05',
    tag: 'ПОРЯДОК',
    title: 'Восстановление учёта',
    description: 'Разбор накопившихся документов и расхождений, план восстановления учётных данных.',
  },
  {
    number: '06',
    tag: 'ПОДДЕРЖКА',
    title: 'Консультации',
    description: 'Разбираем вопросы по учёту и помогаем понять, какие действия нужны именно сейчас.',
  },
];

const benefits = [
  ['01', 'Объясняем человеческим языком', 'Без лишнего канцелярита: вы понимаете, что происходит и какие вопросы требуют внимания.'],
  ['02', 'Согласуем объём заранее', 'Обсуждаем задачи, сроки и границы ответственности до начала работы.'],
  ['03', 'На связи по делу', 'Вы знаете, к кому обратиться и в каком формате передавать документы.'],
  ['04', 'Учитываем особенности бизнеса', 'Предлагаем формат работы после знакомства с вашей деятельностью и документооборотом.'],
];

const packages = [
  {
    name: 'Старт',
    note: 'Для небольшого объёма задач',
    price: 'от 8 000 ₽',
    items: ['Базовые учётные задачи', 'Контроль согласованных сроков', 'Подготовка отчётности по договорённости', 'Ответы на текущие вопросы'],
  },
  {
    name: 'Баланс',
    note: 'Для регулярного сопровождения',
    price: 'от 18 000 ₽',
    featured: true,
    items: ['Всё из пакета «Старт»', 'Регулярный налоговый учёт', 'Сверки и контроль документов', 'Плановые консультации'],
  },
  {
    name: 'Партнёр',
    note: 'Для бизнеса со сложными процессами',
    price: 'По запросу',
    items: ['Индивидуальный перечень работ', 'Задачи по зарплате и кадрам', 'Согласованный регламент взаимодействия', 'Отдельные проекты и консультации'],
  },
];

const questions = [
  ['С кем вы работаете?', 'Формат сопровождения можно подобрать для ИП и небольших компаний. Состав услуг зависит от сферы деятельности, системы налогообложения и объёма операций.'],
  ['Можно ли передать уже действующий учёт?', 'Да, сначала нужно оценить состояние документов и данных. После этого можно согласовать передачу дел и, если потребуется, отдельный план восстановления.'],
  ['Как передавать документы?', 'Обычно процесс можно организовать дистанционно: через согласованное облачное хранилище, электронный документооборот и удобный канал связи.'],
  ['От чего зависит стоимость?', 'На стоимость влияют режим налогообложения, число операций и сотрудников, документооборот и дополнительные задачи. Точный объём работ согласуется до начала сотрудничества.'],
  ['Вы гарантируете отсутствие штрафов?', 'Нет. Ответственность и результат зависят в том числе от исходных данных, действий клиента и применимых требований. Условия работы и зоны ответственности фиксируются отдельно.'],
];

export default function AccountingLandingPage() {
  return (
    <>
      <div className="topline">
        <div className="container topline-inner">
          <span><i className="status-dot" /> БУХГАЛТЕРСКОЕ СОПРОВОЖДЕНИЕ ДЛЯ БИЗНЕСА</span>
          <a href="#contact">Обсудить задачу <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav">
          <a className="brand" href="#top" aria-label="БАЛАНС — на главную">
            <span className="brand-symbol">Б</span>
            <span className="brand-copy">БАЛАНС<small>БУХГАЛТЕРСКОЕ СОПРОВОЖДЕНИЕ</small></span>
          </a>
          <nav className="nav-links" aria-label="Основная навигация">
            <a href="#services">Услуги</a>
            <a href="#approach">Подход</a>
            <a href="#pricing">Форматы</a>
            <a href="#faq">Вопросы</a>
          </nav>
          <a className="nav-button" href="#contact">Связаться <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="eyebrow"><span /> ФИНАНСОВЫЙ ПОРЯДОК ДЛЯ ВАШЕГО ДЕЛА</div>
              <h1>Вы развиваете бизнес.<br /><em>Мы держим</em><br />цифры в порядке.</h1>
              <p className="hero-description">
                Бухгалтерское сопровождение для ИП и компаний.
                Помогаем с учётом, отчётностью и ежедневными вопросами,
                чтобы у вас оставалось больше времени на своё дело.
              </p>
              <div className="hero-actions">
                <a className="button button-gold" href="#contact">Обсудить сопровождение <span aria-hidden="true">↗</span></a>
                <a className="under-link" href="#services">Посмотреть услуги <span aria-hidden="true">↓</span></a>
              </div>
              <div className="hero-points">
                <span><b>✓</b> Понятные условия</span>
                <span><b>✓</b> Персональный подход</span>
                <span><b>✓</b> Удалённый формат</span>
              </div>
            </div>

            <div className="hero-art" aria-label="Иллюстрация бухгалтерского отчёта">
              <div className="art-ring ring-one" />
              <div className="art-ring ring-two" />
              <div className="report-card">
                <div className="report-head"><span>БАЛАНС / СВОДКА</span><span>ПРИМЕР</span></div>
                <div className="report-title">Финансовая картина</div>
                <div className="report-caption">Демонстрационный макет отчёта</div>
                <div className="report-line"><span>Поступления</span><strong>₽ 420 000</strong></div>
                <div className="report-line"><span>Расходы</span><strong>₽ 168 000</strong></div>
                <div className="report-line"><span>Текущие задачи</span><strong>12</strong></div>
                <div className="report-bottom"><span>ПОРЯДОК В ДОКУМЕНТАХ</span><b>В фокусе <i>↗</i></b></div>
              </div>
              <div className="floating-note note-top"><span className="note-icon">✓</span><span>Сроки под контролем<small>Планируем заранее</small></span></div>
              <div className="floating-note note-bottom"><span className="note-icon note-icon-soft">↗</span><span>Понятная отчётность<small>Без сложных формулировок</small></span></div>
            </div>
          </div>
          <div className="hero-bottom-line" />
        </section>

        <section className="audience-strip">
          <div className="container audience-inner">
            <div><span className="audience-number">01</span><strong>ИП</strong><small>Индивидуальным предпринимателям</small></div>
            <div><span className="audience-number">02</span><strong>ООО</strong><small>Небольшим компаниям</small></div>
            <div><span className="audience-number">03</span><strong>МАЛЫЙ БИЗНЕС</strong><small>Тем, кому нужен порядок в учёте</small></div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-heading">
              <div><div className="eyebrow eyebrow-dark"><span /> ЧЕМ МОЖЕМ ПОМОЧЬ</div><h2>Бухгалтерия —<br /><em>без лишнего шума.</em></h2></div>
              <p>Подключаемся к конкретным задачам или берём на себя регулярное сопровождение. Состав работ определяем после знакомства с вашим бизнесом.</p>
            </div>
            <div className="service-grid">
              {services.map((service) => (
                <article className="service-card" key={service.number}>
                  <div className="service-meta"><span>{service.number}</span><span>{service.tag}</span></div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <a href="#contact" aria-label={`Обсудить услугу: ${service.title}`}>↗</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="approach-section" id="approach">
          <div className="container approach-grid">
            <div className="approach-intro">
              <div className="eyebrow"><span /> НАШ ПОДХОД</div>
              <h2>В цифрах —<br /><em>ясность.</em><br />В работе —<br />спокойствие.</h2>
              <p>Хорошее сопровождение — это не только отчёты. Это понятные договорённости, регулярная связь и понимание того, что происходит с учётом.</p>
              <a className="button button-outline" href="#contact">Познакомиться <span aria-hidden="true">↗</span></a>
            </div>
            <div className="benefit-grid">
              {benefits.map(([number, title, description]) => (
                <article className="benefit-card" key={number}>
                  <span>{number}</span><h3>{title}</h3><p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section pricing-section" id="pricing">
          <div className="container">
            <div className="section-heading">
              <div><div className="eyebrow eyebrow-dark"><span /> ФОРМАТЫ СОТРУДНИЧЕСТВА</div><h2>Выбираем объём.<br /><em>Не переплачиваем.</em></h2></div>
              <p>Ниже — ориентиры для макета. Итоговая стоимость зависит от режима налогообложения, операций, сотрудников и состава задач.</p>
            </div>
            <div className="pricing-grid">
              {packages.map((item) => (
                <article className={`price-card ${item.featured ? 'price-card-featured' : ''}`} key={item.name}>
                  {item.featured && <span className="popular-label">ПОПУЛЯРНЫЙ ФОРМАТ</span>}
                  <span className="price-note">{item.note}</span>
                  <h3>{item.name}</h3>
                  <div className="price-value">{item.price}<small>{item.price.includes('₽') ? ' / месяц' : ''}</small></div>
                  <ul>{item.items.map((entry) => <li key={entry}>{entry}</li>)}</ul>
                  <a className={item.featured ? 'button button-gold button-full' : 'button button-light button-full'} href="#contact">Обсудить пакет <span aria-hidden="true">↗</span></a>
                </article>
              ))}
            </div>
            <p className="pricing-disclaimer">Демонстрационные цены и состав пакетов. Перед публикацией замените их на реальные условия работы.</p>
          </div>
        </section>

        <section className="process-section">
          <div className="container">
            <div className="section-heading section-heading-compact">
              <div><div className="eyebrow eyebrow-dark"><span /> КАК НАЧИНАЕМ</div><h2>Четыре шага<br /><em>к порядку.</em></h2></div>
              <p>Сначала разбираемся в ситуации, затем договариваемся о понятном плане действий.</p>
            </div>
            <div className="process-grid">
              {[
                ['01', 'Знакомство', 'Обсуждаем бизнес, текущий учёт и ваши ожидания.'],
                ['02', 'Оценка', 'Определяем объём задач, сроки и формат взаимодействия.'],
                ['03', 'Старт', 'Согласуем перечень работ и порядок передачи документов.'],
                ['04', 'Сопровождение', 'Работаем по договорённостям и остаёмся на связи.'],
              ].map(([number, title, description]) => (
                <article className="process-step" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="container faq-grid">
            <div><div className="eyebrow eyebrow-dark"><span /> ЧАСТЫЕ ВОПРОСЫ</div><h2>Давайте<br /><em>проясним.</em></h2><p>Если вашего вопроса здесь нет — обсудим его лично.</p></div>
            <div className="faq-list">
              {questions.map(([question, answer], index) => (
                <details className="faq-item" key={question} open={index === 0}>
                  <summary>{question}<span aria-hidden="true">+</span></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy">
              <div className="eyebrow"><span /> ОБСУДИМ ВАШУ ЗАДАЧУ</div>
              <h2>Пусть в бизнесе<br /><em>будет больше</em><br />ясности.</h2>
              <p>Расскажите, что сейчас происходит с бухгалтерией. Вместе определим, какая поддержка нужна и с чего лучше начать.</p>
              <div className="contact-placeholder"><span>КОНТАКТЫ ДЛЯ СВЯЗИ</span><strong>Добавьте телефон, почту или мессенджер</strong><small>Сейчас здесь демонстрационный текст</small></div>
            </div>
            <LeadForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <a className="brand brand-footer" href="#top"><span className="brand-symbol">Б</span><span className="brand-copy">БАЛАНС<small>БУХГАЛТЕРСКОЕ СОПРОВОЖДЕНИЕ</small></span></a>
          <div className="footer-nav"><a href="#services">Услуги</a><a href="#pricing">Форматы</a><a href="#faq">Вопросы</a><a href="#contact">Контакты</a></div>
          <a className="back-top" href="#top">Наверх ↑</a>
        </div>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} БАЛАНС. Демонстрационный сайт.</span><span>Цены, контакты и описание услуг требуют согласования перед публикацией.</span></div>
      </footer>
    </>
  );
}
