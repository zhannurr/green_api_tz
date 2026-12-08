export class ApiError extends Error {
  constructor(status, hint, details) {
    super(hint);
    this.status  = status;
    this.details = details;
  }
}

const HTTP_ERRORS = {
  400: 'Некорректный запрос: проверьте параметры (номер получателя, URL файла, текст).',
  401: 'Неверный idInstance или ApiTokenInstance.',
  403: 'Доступ запрещён: инстанс не оплачен, удалён или apiUrl не соответствует инстансу.',
  404: 'Не найдено: проверьте apiUrl и idInstance.',
  429: 'Слишком много запросов. Подождите немного и повторите.',
  466: 'Превышены лимиты тарифа (например, квота на число собеседников на бесплатном тарифе).',
  500: 'Внутренняя ошибка GREEN-API. Повторите позже; если не помогает — проверьте параметры (например, длину подписи).',
  502: 'Сервер GREEN-API временно недоступен (502). Повторите позже.',
  503: 'Сервис временно недоступен (503). Повторите позже.',
};

export function describeHttpError(status) {
  if (HTTP_ERRORS[status]) return HTTP_ERRORS[status];
  if (status >= 500) return `Ошибка на стороне сервера (${status}). Повторите позже.`;
  return `Неожиданный ответ сервера (${status}).`;
}

export function createApiClient({ getCredentials }) {
  return async function callApi(method, body = null) {
    const { apiUrl, idInstance, apiTokenInstance } = getCredentials();
    const url = `${apiUrl}/waInstance${idInstance}/${method}/${apiTokenInstance}`;

    const options = body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { method: 'GET' };

    let res;
    try {
      res = await fetch(url, options);
    } catch {
      throw new ApiError(0, 'Нет ответа от сервера: проверьте интернет-соединение и apiUrl.', null);
    }

    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch { data = text; }

    if (!res.ok) throw new ApiError(res.status, describeHttpError(res.status), data);
    return data;
  };
}
