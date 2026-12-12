import test from 'node:test';
import assert from 'node:assert/strict';

// Валидация заявки повторяет логику app/api/lead/route.js.
// Тесты защищают контракт API: e-mail опционален, телефон 11 цифр, согласие обязательно.

function validateLead(body) {
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const email = String(body.email || '').trim();
  const consent = body.consent === true;

  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Некорректное имя';
  if (phone.replace(/\D/g, '').length !== 11) errors.phone = 'Некорректный телефон';
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200)) errors.email = 'Некорректный e-mail';
  if (!consent) errors.consent = 'Требуется согласие на обработку персональных данных';
  return errors;
}

test('заявка без e-mail валидна (e-mail опционален)', () => {
  const errors = validateLead({ name: 'Иван', phone: '+7 914 402 79 97', consent: true });
  assert.deepEqual(errors, {});
});

test('заявка с корректным e-mail валидна', () => {
  const errors = validateLead({ name: 'Иван', phone: '89144027997', email: 'ivan@example.ru', consent: true });
  assert.deepEqual(errors, {});
});

test('пустое имя отклоняется', () => {
  const errors = validateLead({ name: '', phone: '89144027997', consent: true });
  assert.ok(errors.name);
});

test('короткое имя отклоняется', () => {
  const errors = validateLead({ name: 'Я', phone: '89144027997', consent: true });
  assert.ok(errors.name);
});

test('телефон без 11 цифр отклоняется', () => {
  assert.ok(validateLead({ name: 'Иван', phone: '891440279', consent: true }).phone);
  assert.ok(validateLead({ name: 'Иван', phone: 'abc', consent: true }).phone);
  assert.ok(validateLead({ name: 'Иван', phone: '', consent: true }).phone);
});

test('некорректный e-mail отклоняется', () => {
  assert.ok(validateLead({ name: 'Иван', phone: '89144027997', email: 'no-at-sign', consent: true }).email);
  assert.ok(validateLead({ name: 'Иван', phone: '89144027997', email: 'a@b', consent: true }).email);
});

test('без согласия заявка отклоняется', () => {
  const errors = validateLead({ name: 'Иван', phone: '89144027997', consent: false });
  assert.ok(errors.consent);
});
