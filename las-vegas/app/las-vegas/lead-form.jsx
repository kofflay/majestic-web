'use client';

import { useState } from 'react';

export default function LeadForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    if (onSubmit) onSubmit({ name, phone });
  };

  if (sent) {
    return (
      <p>
        Спасибо! В демонстрационном режиме данные никуда не отправлены —
        позвоните нам, чтобы обсудить задачу.
      </p>
    );
  }

  return (
    <form onSubmit={submit}>
      <label>
        Имя
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Телефон
        <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <button type="submit">Отправить</button>
    </form>
  );
}