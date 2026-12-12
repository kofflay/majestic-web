import { createHash } from 'node:crypto';
import nodemailer from 'nodemailer';
import { validateLead } from '../../../lib/lead-validation.mjs';

const SELLER_EMAIL = process.env.LEADS_EMAIL || 'fin_direkt@mail.ru';
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const MAX_RATE_KEYS = 10_000;
const rateMap = new Map();

function clearExpiredRateKeys() {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [key, times] of rateMap) {
    const recent = times.filter((time) => time > cutoff);
    if (recent.length) rateMap.set(key, recent);
    else rateMap.delete(key);
  }
}

const cleanupTimer = setInterval(clearExpiredRateKeys, RATE_WINDOW_MS);
cleanupTimer.unref?.();

async function readJsonBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('empty_body');

  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error('body_too_large');
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function clientKey(request) {
  // Proxy должен перезаписывать эти заголовки, иначе клиент может подменить адрес.
  const forwarded = request.headers.get('x-real-ip')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded ? createHash('sha256').update(forwarded).digest('hex') : 'anonymous';
}

function isRateLimited(key) {
  const now = Date.now();
  const recent = (rateMap.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    rateMap.set(key, recent);
    return true;
  }
  recent.push(now);
  rateMap.set(key, recent);

  if (rateMap.size > MAX_RATE_KEYS) {
    for (const [storedKey, times] of rateMap) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) rateMap.delete(storedKey);
      if (rateMap.size <= MAX_RATE_KEYS) break;
    }
    if (rateMap.size > MAX_RATE_KEYS) {
      const oldestKey = rateMap.keys().next().value;
      if (oldestKey) rateMap.delete(oldestKey);
    }
  }
  return false;
}

function mailerConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 465);
  if (!host || !user || !pass || !Number.isInteger(port) || port < 1 || port > 65535) return null;
  return {
    host,
    port,
    secure: (process.env.SMTP_SECURE || (port === 465 ? 'true' : 'false')) === 'true',
    auth: { user, pass },
  };
}

export async function POST(request) {
  if (isRateLimited(clientKey(request))) {
    return Response.json(
      { success: false, error: 'Слишком много заявок. Попробуйте позже или позвоните нам.' },
      { status: 429 },
    );
  }

  const config = mailerConfig();
  if (!config) {
    return Response.json(
      { success: false, error: 'Форма временно недоступна. Позвоните нам: +7 914 402-79-97.' },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    const status = error?.message === 'body_too_large' ? 413 : 400;
    return Response.json(
      { success: false, error: status === 413 ? 'Форма слишком большая' : 'Некорректный запрос' },
      { status },
    );
  }

  const { errors, value } = validateLead(body);
  if (Object.keys(errors).length) {
    return Response.json({ success: false, errors, error: Object.values(errors).join('; ') }, { status: 400 });
  }

  const consentAt = new Date().toISOString();
  const consentVersion = '2026-12-12-v1';
  const submittedAt = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
  const text = [
    'Новая заявка с сайта БУХГАЛТЕРР 27',
    '',
    `Имя: ${value.name}`,
    `Телефон: ${value.phone}`,
    `Услуга: ${value.service}`,
    `Комментарий: ${value.message || '—'}`,
    `Согласие на обработку ПД: версия ${consentVersion}, ${consentAt}`,
    `Заявка отправлена: ${submittedAt}`,
  ].join('\n');

  try {
    await nodemailer.createTransport(config).sendMail({
      from: `"БУХГАЛТЕРР 27" <${config.auth.user}>`,
      to: SELLER_EMAIL,
      subject: `Новая заявка с сайта: ${value.service}`,
      text,
    });
  } catch {
    // Не записываем текст заявки, контакты, IP или детали SMTP-ошибки в application log.
    console.error('[lead] SMTP delivery failed');
    return Response.json(
      { success: false, error: 'Не удалось отправить заявку. Позвоните нам: +7 914 402-79-97.' },
      { status: 502 },
    );
  }

  return Response.json({ success: true });
}