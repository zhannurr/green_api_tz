import './style.css';
import { createApiClient, ApiError } from './api.js';
import { createHandlers } from './handlers.js';
import {
  DEFAULT_API_URL, ValidationError, validateField,
  normalizeApiUrl, validateIdInstance, validateToken,
} from './validators.js';

const EYE_ICON = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>
  </svg>`;
const EYE_OFF_ICON = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/>
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/>
  </svg>`;

document.querySelector('#app').innerHTML = `
  <div class="layout">
    <aside class="controls">
      <div class="section-title">Подключение</div>
      <input id="apiUrl" type="text" placeholder="apiUrl" value="${DEFAULT_API_URL}" autocomplete="off" />
      <input id="idInstance" type="text" placeholder="idInstance" autocomplete="off" />
      <div class="input-group">
        <input id="apiTokenInstance" type="password" placeholder="ApiTokenInstance" autocomplete="off" />
        <button type="button" id="toggleToken" class="icon-btn" aria-label="Показать токен" title="Показать токен">${EYE_ICON}</button>
      </div>

      <div class="divider"></div>

      <button class="btn" data-method="getSettings">getSettings</button>
      <button class="btn" data-method="getStateInstance">getStateInstance</button>

      <div class="divider"></div>

      <input id="chatId" type="text" placeholder="+7 (777) 123-45-67" />
      <textarea id="message" rows="3" placeholder="Введите сообщение"></textarea>
      <button class="btn" data-method="sendMessage">sendMessage</button>

      <div class="divider"></div>

      <input id="chatIdFile" type="text" placeholder="+7 (777) 123-45-67" />
      <input id="urlFile" type="text" placeholder="Введите ссылку на файл" />
      <button class="btn" data-method="sendFileByUrl">sendFileByUrl</button>
    </aside>

    <section class="response-panel">
      <div class="response-head">
        <span class="response-label">Ответ</span>
        <div id="state" class="state" hidden>
          <span class="state-dot"></span>
          <span id="stateText"></span>
        </div>
      </div>

      <div id="hint" class="hint" hidden></div>

      <textarea id="response" readonly spellcheck="false" aria-label="Ответ сервера"></textarea>

      <div class="response-actions">
        <button type="button" id="copyResponse" class="btn-secondary">Копировать</button>
      </div>
    </section>
  </div>
`;

const $ = (selector) => document.querySelector(selector);

const apiUrlInput           = $('#apiUrl');
const idInstanceInput       = $('#idInstance');
const apiTokenInstanceInput = $('#apiTokenInstance');
const chatIdInput           = $('#chatId');
const chatIdFileInput       = $('#chatIdFile');
const messageInput          = $('#message');
const urlFileInput          = $('#urlFile');
const responseEl            = $('#response');
const hintEl                = $('#hint');
const stateEl               = $('#state');
const stateTextEl           = $('#stateText');
const copyResponseBtn       = $('#copyResponse');

function showBadge(badge) {
  stateEl.hidden = false;
  stateEl.dataset.kind = badge.kind;
  stateEl.title = badge.title;
  stateTextEl.textContent = badge.label;
}

function showResponse(data) {
  responseEl.value = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
}

function showHint(kind, text) {
  if (!text) { hintEl.hidden = true; return; }
  hintEl.hidden = false;
  hintEl.dataset.kind = kind;
  hintEl.textContent = text;
}

function readCredentials() {
  return {
    apiUrl:           validateField(apiUrlInput, normalizeApiUrl),
    idInstance:       validateField(idInstanceInput, validateIdInstance),
    apiTokenInstance: validateField(apiTokenInstanceInput, validateToken),
  };
}

const callApi = createApiClient({ getCredentials: readCredentials });

const methodHandlers = createHandlers({
  callApi,
  fields: { chatId: chatIdInput, message: messageInput, chatIdFile: chatIdFileInput, urlFile: urlFileInput },
});

function setButtonsDisabled(disabled) {
  document.querySelectorAll('.btn[data-method]').forEach((btn) => { btn.disabled = disabled; });
}

function clearInvalid() {
  document.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
}

async function runMethod(method) {
  clearInvalid();
  showHint(null);
  showResponse('Выполняется запрос...');
  setButtonsDisabled(true);

  try {
    const result = await methodHandlers[method]();
    if (!result) { showResponse(''); return; }
    showResponse(result.data);
    showHint(...result.hint);
    if (result.badge) showBadge(result.badge);
  } catch (error) {
    if (error instanceof ValidationError) {
      error.field?.classList.add('is-invalid');
      error.field?.focus();
      showHint('err', error.message);
      showResponse({ error: error.message });
    } else if (error instanceof ApiError) {
      showHint('err', error.message);
      showResponse({ error: error.message, status: error.status || null, response: error.details });
    } else {
      showHint('err', 'Непредвиденная ошибка. Подробности ниже.');
      showResponse({ error: error.message });
    }
  } finally {
    setButtonsDisabled(false);
  }
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    document.body.append(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }
  const original = button.textContent;
  button.textContent = 'Скопировано ✓';
  setTimeout(() => { button.textContent = original; }, 1500);
}

document.querySelectorAll('.btn[data-method]').forEach((btn) => {
  btn.addEventListener('click', () => runMethod(btn.dataset.method));
});

document.querySelectorAll('input, textarea').forEach((el) => {
  el.addEventListener('input', () => el.classList.remove('is-invalid'));
});

$('#toggleToken').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const show   = apiTokenInstanceInput.type === 'password';
  apiTokenInstanceInput.type = show ? 'text' : 'password';
  button.innerHTML = show ? EYE_OFF_ICON : EYE_ICON;
  const label = show ? 'Скрыть токен' : 'Показать токен';
  button.setAttribute('aria-label', label);
  button.title = label;
});

copyResponseBtn.addEventListener('click', () => copyText(responseEl.value, copyResponseBtn));
