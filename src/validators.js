export const DEFAULT_API_URL = 'https://api.green-api.com';

export class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.field = field;
  }
}

export function normalizeChatId(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new ValidationError('Укажите номер получателя.');
  if (/^\d+@(c|g)\.us$/.test(trimmed)) return trimmed;
  if (/@/.test(trimmed)) throw new ValidationError('Неверный chatId: ожидается номер или формат 79001234567@c.us / ...@g.us.');

  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (digits.length === 10) digits = `7${digits}`;
  if (digits.length < 11 || digits.length > 15) {
    throw new ValidationError('Номер должен содержать код страны и 11–15 цифр, например +7 777 123-45-67.');
  }
  return `${digits}@c.us`;
}

export function normalizeApiUrl(value) {
  let raw = value.trim() || DEFAULT_API_URL;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    return new URL(raw).origin;
  } catch {
    throw new ValidationError('Некорректный apiUrl. Пример: https://api.green-api.com');
  }
}

export function validateIdInstance(value) {
  const id = value.trim();
  if (!id)              throw new ValidationError('Заполните idInstance.');
  if (!/^\d+$/.test(id)) throw new ValidationError('idInstance состоит только из цифр.');
  return id;
}

export function validateToken(value) {
  const token = value.trim();
  if (!token) throw new ValidationError('Заполните ApiTokenInstance.');
  return token;
}

export function validateMessage(value) {
  const message = value.trim();
  if (!message) throw new ValidationError('Введите текст сообщения.');
  return message;
}

export function parseFileUrl(value) {
  const urlFile = value.trim();
  if (!urlFile) throw new ValidationError('Укажите URL файла.');

  let parsed;
  try { parsed = new URL(urlFile); } catch { parsed = null; }
  if (!parsed || !/^https?:$/.test(parsed.protocol)) {
    throw new ValidationError('Укажите корректный URL файла (начинается с http:// или https://).');
  }

  const fileName = decodeURIComponent(parsed.pathname.split('/').pop() || '');
  if (!/\.[a-z0-9]+$/i.test(fileName)) {
    throw new ValidationError('В ссылке не видно имени файла с расширением (например, horse.png).');
  }
  if (/\.(html?|php|aspx?|jsp)$/i.test(fileName)) {
    throw new ValidationError('Ссылка ведёт на веб-страницу, а не на файл. Нужна прямая ссылка на файл (например, .png, .jpg, .pdf).');
  }
  return { urlFile, fileName };
}

export function validateField(input, validator) {
  try {
    return validator(input.value);
  } catch (error) {
    if (error instanceof ValidationError) error.field = input;
    throw error;
  }
}
