# ЛР4 — клиент на Vue.js для гостиницы (вариант 1)

Клиент для API из ЛР3. Описание интерфейсов и скриншоты — в MkDocs-отчёте (`docs/lr4/report.md`).

## Запуск

1. Запустить backend из ЛР3: `python manage.py runserver` (порт 8000).
2. В этой папке:

```bash
npm install
npm run dev
```

Открыть http://localhost:5173. Адрес сервера задаётся в `.env` (`VITE_API_URL`), пример — `.env.example`.

Сборка: `npm run build`.

## Что нужно изменить в backend (ЛР3)

См. `BACKEND_CHANGES.md`.
