import { validateField, normalizeChatId, validateMessage, parseFileUrl } from './validators.js';

const INSTANCE_STATES = {
  authorized:    { kind: 'ok',   text: 'Авторизован — инстанс готов к работе' },
  notAuthorized: { kind: 'warn', text: 'Не авторизован — отсканируйте QR-код в личном кабинете GREEN-API' },
  blocked:       { kind: 'err',  text: 'Номер заблокирован WhatsApp' },
  sleepMode:     { kind: 'warn', text: 'Спящий режим — телефон не в сети' },
  starting:      { kind: 'warn', text: 'Инстанс запускается — подождите до 5 минут' },
  yellowCard:    { kind: 'warn', text: 'Отправка приостановлена (подозрение на спам)' },
};

export function describeState(stateInstance) {
  return INSTANCE_STATES[stateInstance] ?? { kind: 'warn', text: `Неизвестный статус: ${stateInstance}` };
}

export function createHandlers({ callApi, fields }) {
  return {
    async getSettings() {
      const data = await callApi('getSettings');
      return { data, hint: ['ok', 'Настройки инстанса получены.'] };
    },

    async getStateInstance() {
      const data  = await callApi('getStateInstance');
      const state = describeState(data.stateInstance);
      return {
        data,
        hint:  [state.kind, state.text],
        badge: { kind: state.kind, label: data.stateInstance, title: state.text },
      };
    },

    async sendMessage() {
      const chatId  = validateField(fields.chatId, normalizeChatId);
      const message = validateField(fields.message, validateMessage);
      const data = await callApi('sendMessage', { chatId, message });
      return { data, hint: ['ok', 'Сообщение поставлено в очередь на отправку.'] };
    },

    async sendFileByUrl() {
      const chatId = validateField(fields.chatIdFile, normalizeChatId);
      const { urlFile, fileName } = validateField(fields.urlFile, parseFileUrl);
      const data = await callApi('sendFileByUrl', { chatId, urlFile, fileName });
      return { data, hint: ['ok', `Файл «${fileName}» поставлен в очередь на отправку.`] };
    },
  };
}
