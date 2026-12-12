import nodemailer from 'nodemailer';

const SELLER_EMAIL = process.env.LEADS_EMAIL || 'fin_direkt@mail.ru';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  if (!host) {
    // Режим без SMTP: письма «отправляются» в лог (для разработки)
    console.warn('[lead] SMTP не настроен (SMTP_HOST). Письма выводятся в лог.');
    return nodemailer.createTransport({ jsonTransport: true });
  }
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 465),
    secure: (process.env.SMTP_SECURE || 'true') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function saveLead(lead) {
  // Заявки логируются в stdout; для продакшена подключите БД.
  console.log('[lead]', JSON.stringify(lead));
}

function sellerEmail(lead) {
  return {
    from: `"БУХГАЛТЕРР 27" <${process.env.SMTP_USER || SELLER_EMAIL}>`,
    to: SELLER_EMAIL,
    replyTo: lead.email,
    subject: `Новая заявка с сайта: ${lead.service}`,
    text: [
      'Новая заявка с сайта',
      '',
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      `E-mail: ${lead.email}`,
      `Компания: ${lead.company || '—'}`,
      `Услуга: ${lead.service}`,
      `Комментарий: ${lead.message || '—'}`,
      `Согласие на обработку ПД (152-ФЗ): получено ${lead.consentAt}`,
      `IP: ${lead.ip}`,
      `Время: ${lead.submittedAt}`,
    ].join('\n'),
    html: `
      <h2 style="color:#1e5eff">Новая заявка с сайта</h2>
      <table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
        <tr><td><b>Имя:</b></td><td>${esc(lead.name)}</td></tr>
        <tr><td><b>Телефон:</b></td><td><a href="tel:${esc(lead.phone)}">${esc(lead.phone)}</a></td></tr>
        <tr><td><b>E-mail:</b></td><td><a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a></td></tr>
        <tr><td><b>Компания:</b></td><td>${esc(lead.company || '—')}</td></tr>
        <tr><td><b>Услуга:</b></td><td>${esc(lead.service)}</td></tr>
        <tr><td><b>Комментарий:</b></td><td>${esc(lead.message || '—')}</td></tr>
        <tr><td><b>Согласие (152-ФЗ):</b></td><td>получено ${esc(lead.consentAt)}</td></tr>
        <tr><td><b>IP:</b></td><td>${esc(lead.ip)}</td></tr>
        <tr><td><b>Время:</b></td><td>${esc(lead.submittedAt)}</td></tr>
      </table>`,
  };
}

function clientEmail(lead) {
  return {
    from: `"БУХГАЛТЕРР 27" <${process.env.SMTP_USER || SELLER_EMAIL}>`,
    to: lead.email,
    subject: 'Ваша заявка принята — БУХГАЛТЕРР 27',
    text: [
      `Здравствуйте, ${lead.name}!`,
      '',
      'Спасибо за обращение в БУХГАЛТЕРР 27. Ваша заявка принята:',
      '',
      `Услуга: ${lead.service}`,
      `Телефон: ${lead.phone}`,
      `E-mail: ${lead.email}`,
      '',
      'Мы свяжемся с вами в ближайшее время.',
      '',
      'С уважением,',
      'БУХГАЛТЕРР 27',
      '+7 914 402-79-97 · fin_direkt@mail.ru',
      '',
      'Вы получили это письмо, потому что отправили заявку на сайте',
      'и дали согласие на обработку персональных данных (ФЗ-152).',
    ].join('\n'),
  };
}

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return Response.json({ success: false, error: 'Некорректный запрос' }, { status: 400 });
  }

  const name = String(b.name || '').trim();
  const phone = String(b.phone || '').trim();
  const email = String(b.email || '').trim();
  const company = String(b.company || '').trim().slice(0, 200);
  const service = String(b.service || '').trim().slice(0, 200);
  const message = String(b.message || '').trim().slice(0, 2000);
  const consent = b.consent === true;

  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Некорректное имя';
  if (phone.replace(/\D/g, '').length !== 11) errors.phone = 'Некорректный телефон';
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200)) errors.email = 'Некорректный e-mail';
  if (!consent) errors.consent = 'Требуется согласие на обработку персональных данных';

  if (Object.keys(errors).length) {
    return Response.json({ success: false, error: Object.values(errors).join('; ') }, { status: 400 });
  }

  const now = new Date();
  const lead = {
    name, phone, email, company, service, message,
    consent: true,
    consentAt: now.toISOString(),
    submittedAt: now.toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }),
    ip: (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '',
    userAgent: String(request.headers.get('user-agent') || '').slice(0, 300),
  };

  saveLead(lead);

  const transporter = getTransporter();
  const results = await Promise.allSettled([
    transporter.sendMail(sellerEmail(lead)),
    transporter.sendMail(clientEmail(lead)),
  ]);

  const sellerOk = results[0].status === 'fulfilled';
  const clientOk = results[1].status === 'fulfilled';
  if (!sellerOk) console.error('[lead] Ошибка письма продавцу:', results[0].reason);
  if (!clientOk) console.error('[lead] Ошибка письма клиенту:', results[1].reason);

  return Response.json({
    success: true,
    sellerEmailOk: sellerOk,
    clientEmailOk: clientOk,
    sentTo: email || null,
  });
}
