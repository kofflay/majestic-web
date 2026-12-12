# Production-деплой

В репозитории есть два независимых production-приложения. Основные правила поведения определяются workflows и deploy scripts; этот файл — краткая карта для оператора.

## Корневое приложение (LSPD)

Изменения корневого приложения в `main` запускают `.github/workflows/deploy-main.yml` (путь `las-vegas/**` исключён). Workflow создаёт резервную ссылку на предыдущий коммит, ставит Node.js 24 и зависимости из lock-файла, запускает Node-тесты и production-сборку, затем использует ограниченный SSH deploy-helper, проверяет публичный health route и запрашивает rollback при провале проверки.

Подробности переключения blue-green слотов см. в [blue-green deployment](blue-green-deployment.md). Команды и имена сервисов в этом файле должны сверяться с текущими `scripts/memphis-deploy`, `scripts/install-memphis-deploy.sh` и workflow перед ручной операцией на VPS.

## Бухгалтерский сайт Las Vegas

Изменения под `las-vegas/**` запускают отдельный workflow `.github/workflows/deploy-las-vegas.yml`: `npm ci`, тесты, standalone build и подготовка отдельного релизного архива.

Деплой включается только при repository variable `LAS_VEGAS_DEPLOY_READY=true` и наличии необходимых secrets `LAS_VEGAS_DEPLOY_HOST`, `LAS_VEGAS_DEPLOY_USER`, `LAS_VEGAS_DEPLOY_SSH_KEY`, `LAS_VEGAS_DEPLOY_KNOWN_HOSTS`. Workflow использует выделенный helper `/usr/local/sbin/las-vegas-deploy`, проверяет маршрут `/las-vegas/` и вызывает LV-only rollback при неудаче. Не включайте gate, пока изолированный сервис, Nginx route и helper не подготовлены.

## Ручные действия

- Проверяйте статусы всех workflow после коммита в `main`; успешная сборка не означает, что условный деплой Las Vegas запускался.
- Не копируйте секреты в репозиторий, артефакты, журналы или команды.
- Для ручного rollback используйте соответствующий helper и инструкции владельца VPS. Не запускайте старые команды, пока не сверите их с актуальным helper на сервере.
