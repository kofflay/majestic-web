import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLead } from '../lib/lead-validation.mjs';

const validLead = {
  name: 'Иван',
  phone: '+7 914 402-79-97',
  service: 'Бухгалтерия под ключ',
  message: '',
  consent: true,
};

test('корректная заявка без лишних персональных данных принимается', () => {
  const result = validateLead(validLead);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.value, {
    name: 'Иван',
    phone: '+79144027997',
    service: 'Бухгалтерия под ключ',
    message: '',
  });
});

test('российский номер с 8 нормализуется', () => {
  assert.equal(validateLead({ ...validLead, phone: '8 (914) 402-79-97' }).value.phone, '+79144027997');
});

test('отклоняются короткое и слишком длинное имя', () => {
  assert.ok(validateLead({ ...validLead, name: 'Я' }).errors.name);
  assert.ok(validateLead({ ...validLead, name: 'И'.repeat(101) }).errors.name);
});

test('отклоняется телефон с неверным количеством цифр или кодом страны', () => {
  assert.ok(validateLead({ ...validLead, phone: '891440279' }).errors.phone);
  assert.ok(validateLead({ ...validLead, phone: '+1 415 555 2671' }).errors.phone);
});

test('услуга должна совпадать с доступным вариантом', () => {
  assert.ok(validateLead({ ...validLead, service: 'Неизвестная услуга' }).errors.service);
});

test('комментарий ограничен 2000 символами', () => {
  assert.ok(validateLead({ ...validLead, message: 'x'.repeat(2001) }).errors.message);
});

test('согласие обязательно, тело должно быть объектом', () => {
  assert.ok(validateLead({ ...validLead, consent: false }).errors.consent);
  assert.ok(validateLead(null).errors.body);
  assert.ok(validateLead([]).errors.body);
});