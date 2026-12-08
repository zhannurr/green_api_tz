import './style.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <section class="page-shell">
    <header class="header">
      <div>
        <p class="eyebrow">GREEN-API</p>
        <h1>Управление инстансом</h1>
        <p class="subtitle">Тестовая консоль для вызова методов API</p>
      </div>
      <span class="status-badge">Подключение не проверено</span>
    </header>

    <div class="layout">
      <section class="card connection-card">
        <h2>Параметры подключения</h2>
        <label>
          <span>idInstance</span>
          <input id="idInstance" type="text" placeholder="Введите idInstance" autocomplete="off" />
        </label>
        <label>
          <span>ApiTokenInstance</span>
          <input id="apiTokenInstance" type="password" placeholder="Введите ApiTokenInstance" autocomplete="off" />
        </label>
        <button class="button button-primary" type="button" disabled>Проверить подключение</button>
      </section>

      <section class="card actions-card">
        <h2>Методы API</h2>
        <div class="actions-grid">
          <button class="button" type="button" disabled>getSettings</button>
          <button class="button" type="button" disabled>getStateInstance</button>
          <button class="button" type="button" disabled>sendMessage</button>
          <button class="button" type="button" disabled>sendFileByUrl</button>
        </div>
        <p class="hint">Функциональность методов добавим следующим этапом.</p>
      </section>
    </div>

    <section class="card response-card">
      <div class="response-heading">
        <h2>Ответ API</h2>
        <span>только для чтения</span>
      </div>
      <pre id="response">Здесь появится ответ выбранного метода.</pre>
    </section>
  </section>
`;

