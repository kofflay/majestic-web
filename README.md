# majestic-web

Репозиторий содержит два независимых Next.js-приложения:

- **Корневое приложение** — кабинет и формы LSPD проекта Nova RP Horizon. Использует Discord OAuth и Redis.
- **`las-vegas/`** — отдельный сайт бухгалтерских услуг «БУХГАЛТЕРР 27», развёрнутый на `/las-vegas/`. Инструкции: [`las-vegas/README.md`](las-vegas/README.md).

## Корневое приложение

```bash
npm ci
npm run dev
npm test
npm run build
```

Запуск требует настроенного Redis, Discord OAuth и серверного `JWT_SECRET`. Создайте локальный `.env` на основе `.env.example`; не добавляйте реальные ключи и пароли в Git. В шаблоне указан Redirect URI `/api/auth`, соответствующий обработчику `pages/api/auth.js`.

## Деплой

- Корневое приложение: `.github/workflows/deploy-main.yml`; автоматический production workflow для изменений в `main`, кроме изолированного пути `las-vegas/**`.
- Сайт Las Vegas: `.github/workflows/deploy-las-vegas.yml`; отдельные тесты, сборка и изолированный деплой при включённом repository variable `LAS_VEGAS_DEPLOY_READY`.
- Общие CI-проверки: `.github/workflows/ci.yml`.
- Сценарий production-деплоя и проверки инфраструктуры описан в [`docs/blue-green-deployment.md`](docs/blue-green-deployment.md); сами workflows и deploy scripts являются источником актуального поведения.

## Границы и безопасность данных

RP-формы предназначены для вымышленных персонажей. Не вводите реальные документы, контакты, сведения о здоровье или персональные данные третьих лиц. Общая подсказка отображается в компоненте `components/FormShell.js`.

Для операторских privacy-документов, уведомления Роскомнадзора и подтверждения фактического размещения систем хранения нужны реальные сведения владельца и инфраструктуры. Не считайте пример `.env` или документацию подтверждением настроенной production-среды.