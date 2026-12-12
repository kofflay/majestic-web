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
  // IP и User-Agent не логируем и не храним.
  console.log('[lead]', JSON.stringify({
    name: lead.name,
    phone: lead.phone,
    service: lead.service,
    consentAt: lead.consentAt,
    submittedAt: lead.submittedAt,
  }));
}

// Простой rate-limit по IP: не более 5 заявок за 10 минут с одного адреса.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const rateMap = new Map();
setInterval(() => rateMap.clear(), RATE_WINDOW_MS).unref?.();

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateMap.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    rateMap.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateMap.set(ip, hits);
  return false;
}

function sellerEmail(lead) {
  return {
    from: `"БУХГАЛТЕРР 27" <${process.env.SMTP_USER || SELLER_EMAIL}>`,
    to: SELLER_EMAIL,
    replyTo: lead.email || undefined,
    subject: `Новая заявка с сайта: ${lead.service}`,
    text: [
      'Новая заявка с сайта',
      '',
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      `E-mail: ${lead.email || '—'}`,
      `Компания: ${lead.company || '—'}`,
      `Услуга: ${lead.service}`,
      `Комментарий: ${lead.message || '—'}`,
      `Согласие на обработку ПД (152-ФЗ): получено ${lead.consentAt}`,
      `Время: ${lead.submittedAt}`,
    ].join('\n'),
    html: `
      <h2 style="color:#1e5eff">Новая заявка с сайта</h2>
      <table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
        <tr><td><b>Имя:</b></td><td>${esc(lead.name)}</td></tr>
        <tr><td><b>Телефон:</b></td><td><a href="tel:${esc(lead.phone)}">${esc(lead.phone)}</a></td></tr>
        <tr><td><b>E-mail:</b></td><td>${lead.email ? `<a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a>` : '—'}</td></tr>
        <tr><td><b>Компания:</b></td><td>${esc(lead.company || '—')}</td></tr>
        <tr><td><b>Услуга:</b></td><td>${esc(lead.service)}</td></tr>
        <tr><td><b>Комментарий:</b></td><td>${esc(lead.message || '—')}</td></tr>
        <tr><td><b>Согласие (152-ФЗ):</b></td><td>получено ${esc(lead.consentAt)}</td></tr>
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
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) {
    return Response.json(
      { success: false, error: 'Слишком много заявок. Попробуйте позже или позвоните нам.' },
      { status: 429 },
    );
  }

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
  };

  saveLead(lead);

  const transporter = getTransporter();
  const sendJobs = [transporter.sendMail(sellerEmail(lead))];
  // Письмо клиенту отправляем только если он указал e-mail.
  if (email) sendJobs.push(transporter.sendMail(clientEmail(lead)));
  const results = await Promise.allSettled(sendJobs);

  const sellerOk = results[0].status === 'fulfilled';
  const clientOk = email ? results[1].status === 'fulfilled' : null;
  if (!sellerOk) console.error('[lead] Ошибка письма продавцу:', results[0].reason);
  if (email && clientOk === false) console.error('[lead] Ошибка письма клиенту:', results[1].reason);

  if (!sellerOk) {
    // Заявка сохранена в логах, но уведомление не доставлено — честно сообщаем об ошибке.
    return Response.json({
      success: false,
      error: 'Заявка принята, но уведомление не доставлено. Позвоните нам: +7 914 402-79-97.',
    }, { status: 502 });
  }

  return Response.json({
    success: true,
    clientEmailOk: clientOk,
    sentTo: email || null,
  });
}
