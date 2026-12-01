'use client';

import { useState } from 'react';

export default function LeadForm() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form className="lead-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <span className="eyebrow eyebrow-dark">ПЕРВЫЙ ШАГ</span>
        <h3>Расскажите о своей задаче</h3>
        <p>Обсудим ваш бизнес и подберём подходящий формат сопровождения.</p>
      </div>
      <label>
        Ваше имя
        <input name="name" autoComplete="name" placeholder="Как к вам обращаться" required />
      </label>
      <label>
        Телефон или мессенджер
        <input name="contact" autoComplete="tel" placeholder="+7 (___) ___-__-__" required />
      </label>
      <label>
        Чем можем помочь?
        <select name="service" defaultValue="Комплексное бухгалтерское сопровождение">
          <option>Комплексное бухгалтерское сопровождение</option>
          <option>Налоговый учёт и отчётность</option>
          <option>Расчёт заработной платы</option>
          <option>Восстановление учёта</option>
          <option>Разовая консультация</option>
          <option>Другое</option>
        </select>
      </label>
      <label>
        Пара слов о бизнесе <span className="optional">(необязательно)</span>
        <textarea name="message" rows="3" placeholder="Сфера деятельности, количество сотрудников, вопрос..." />
      </label>
      <button className="button button-gold button-full" type="submit">
        Отправить запрос <span aria-hidden="true">↗</span>
      </button>
      {submitted ? (
        <p className="form-feedback" role="status">
          Это демонстрационная форма: данные никуда не отправлены. Перед публикацией подключим почту или CRM.
        </p>
      ) : (
        <p className="form-privacy">
          Не указывайте здесь пароли, банковские реквизиты и другие конфиденциальные данные.
          Форма пока работает в демонстрационном режиме.
        </p>
      )}
    </form>
  );
}
