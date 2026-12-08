import './style.css';

document.querySelector('#app').innerHTML = `
  <div class="layout">
    <div class="controls">
      <input id="idInstance"       type="text"     placeholder="idInstance"       autocomplete="off" />
      <input id="apiTokenInstance" type="password" placeholder="ApiTokenInstance" autocomplete="off" />

      <button class="btn" data-method="getSettings">getSettings</button>
      <button class="btn" data-method="getStateInstance">getStateInstance</button>

      <div class="divider"></div>

      <input    id="chatId"  type="text"     placeholder="7777234567" />
      <textarea id="message" rows="3"        placeholder="Hello World!"></textarea>
      <button   class="btn"  data-method="sendMessage">sendMessage</button>

      <div class="divider"></div>

      <input id="chatIdFile" type="text" placeholder="7777234567" />
      <input id="urlFile"    type="text" placeholder="https://my.site.com/img/horse.png" />
      <button class="btn" data-method="sendFileByUrl">sendFileByUrl</button>
    </div>

    <div class="response-panel">
      <div class="response-label">Ответ:</div>
      <pre id="response"></pre>
    </div>
  </div>
`;

const idInstanceInput       = document.querySelector('#idInstance');
const apiTokenInstanceInput = document.querySelector('#apiTokenInstance');
const chatIdInput           = document.querySelector('#chatId');
const chatIdFileInput       = document.querySelector('#chatIdFile');
const messageInput          = document.querySelector('#message');
const urlFileInput          = document.querySelector('#urlFile');
const responseEl            = document.querySelector('#response');


function showResponse(data) {
  responseEl.textContent = typeof data === 'string'
    ? data
    : JSON.stringify(data, null, 2);
}

function formatChatId(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Укажите номер получателя.');
  if (trimmed.endsWith('@c.us') || trimmed.endsWith('@g.us')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) throw new Error('Номер должен содержать цифры.');
  return `${digits}@c.us`;
}

function setButtonsDisabled(disabled) {
  document.querySelectorAll('.btn').forEach((btn) => { btn.disabled = disabled; });
}

const BASE_URL = 'https://api.green-api.com';

async function callApi(method, body = null) {
  const idInstance       = idInstanceInput.value.trim();
  const apiTokenInstance = apiTokenInstanceInput.value.trim();

  if (!idInstance || !apiTokenInstance) {
    throw new Error('Заполните idInstance и ApiTokenInstance.');
  }

  const url = `${BASE_URL}/waInstance${idInstance}/${method}/${apiTokenInstance}`;

  const options = body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : { method: 'GET' };

  const res  = await fetch(url, options);
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${JSON.stringify(data)}`);

  return data;
}


async function handleGetSettings() {
  return callApi('getSettings');
}

async function handleGetStateInstance() {
  return callApi('getStateInstance');
}

async function handleSendMessage() {
  const chatId  = formatChatId(chatIdInput.value);
  const message = messageInput.value.trim();
  if (!message) throw new Error('Введите текст сообщения.');
  return callApi('sendMessage', { chatId, message });
}

async function handleSendFileByUrl() {
  const chatId  = formatChatId(chatIdFileInput.value);
  const urlFile = urlFileInput.value.trim();
  let parsed;
  try { parsed = new URL(urlFile); } catch { parsed = null; }
  if (!parsed || !/^https?:$/.test(parsed.protocol)) throw new Error('Укажите корректный URL файла.');
  const fileName = decodeURIComponent(parsed.pathname.split('/').pop() || '');
  if (!/\.[a-z0-9]+$/i.test(fileName)) throw new Error('В ссылке не видно имени файла с расширением (например, horse.png).');
  if (/\.(html?|php|aspx?|jsp)$/i.test(fileName)) throw new Error('Ссылка ведёт на веб-страницу, а не на файл. Нужна прямая ссылка на файл (например, .png, .jpg, .pdf).');
  return callApi('sendFileByUrl', { chatId, urlFile, fileName });
}

const methodHandlers = {
  getSettings:     handleGetSettings,
  getStateInstance: handleGetStateInstance,
  sendMessage:     handleSendMessage,
  sendFileByUrl:   handleSendFileByUrl,
};


async function runMethod(method) {
  showResponse('Выполняется запрос...');
  setButtonsDisabled(true);

  try {
    const data = await methodHandlers[method]();
    showResponse(data);
  } catch (error) {
    showResponse({ error: error.message });
  } finally {
    setButtonsDisabled(false);
  }
}


document.querySelectorAll('.btn[data-method]').forEach((btn) => {
  btn.addEventListener('click', () => runMethod(btn.dataset.method));
});
