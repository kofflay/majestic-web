export const SERVICE_OPTIONS = Object.freeze([
  'Бухгалтерия под ключ',
  'Нулевая отчётность',
  'Расчёт зарплаты и кадры',
  'Восстановление учёта',
  'Консультации',
  'Индивидуальные задачи',
]);

const SERVICES = new Set(SERVICE_OPTIONS);

export function validateLead(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Некорректный запрос' }, value: null };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
  let digits = rawPhone.replace(/\D/g, '');
  if (digits[0] === '8') digits = '7' + digits.slice(1);
  const service = typeof body.service === 'string' ? body.service.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const consent = body.consent === true;

  if (name.length < 2 || name.length > 100) errors.name = 'Укажите имя длиной от 2 до 100 символов';
  if (digits.length !== 11 || digits[0] !== '7') errors.phone = 'Укажите корректный российский номер телефона';
  if (!SERVICES.has(service)) errors.service = 'Выберите услугу из списка';
  if (message.length > 2000) errors.message = 'Комментарий должен быть не длиннее 2000 символов';
  if (!consent) errors.consent = 'Требуется согласие на обработку персональных данных';

  return {
    errors,
    value: Object.keys(errors).length ? null : {
      name,
      phone: '+7' + digits.slice(1),
      service,
      message,
    },
  };
}