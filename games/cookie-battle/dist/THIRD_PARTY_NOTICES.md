# Происхождение компонентов / Third-party notices
Базовый аудит Cookie Battle 1.0.6 от 11 декабря 2026 г.; обновление для Sugar Legions: Siege 1.0.7.

## Собственные ресурсы проекта
- `assets/card-*.svg`, `assets/fighter-*.svg`: 80 файлов, воспроизводятся скриптом `tools/art.py` из каталога `src/content.mjs`. Созданы для проекта с помощью ИИ; внешние изображения и шрифты в SVG не обнаружены. Права заявляются только в фактически принадлежащем объеме. `tools/sprites.py` вызывает генератор.
- `promo/*.png`: иконка и две обложки, созданы `tools/promo.py` из этих SVG; текст обложек отрисован DejaVu Sans Bold. Графика и промоматериалы повторно генерируются локально; результаты проверки 1.0.7 см. docs/TEST_REPORT.md.
- `src/*.mjs`, `style.css`, `index.html`: реализация проекта с помощью ИИ; импортов сторонних runtime-библиотек не обнаружено. Звук синтезируется осцилляторами Web Audio API. Эффекты арены, частицы и интерфейс реализованы собственным CSS/JS. Отдельных аудиофайлов нет.
- `docs/*.png`: снимки интерфейса и графики; исторические снимки не регенерировались.

## Сторонние компоненты
| Компонент | Использование | Условия |
|---|---|---|
| Yandex Games SDK | `/sdk.js` подключается платформой в `dist/index.html`; собственного файла SDK в архиве нет | Условия Яндекса: https://yandex.ru/legal/yandexgames/ru/ и https://yandex.ru/legal/licensegames/ru/ ; SDK: https://yandex.ru/dev/games/doc/ru/sdk/sdk-about |
| DejaVu Sans Bold | Локальный шрифт в `tools/promo.py`; только растрированный текст обложек, TTF не включен | DejaVu / Bitstream Vera license: https://dejavu-fonts.github.io/License.html . При добавлении файлов шрифта в дистрибутив приложить применимые уведомления и полный текст лицензии. |
| Системные шрифты | CSS `system-ui,-apple-system,Segoe UI,sans-serif`; файлы не поставляются | Условия поставщика ОС/браузера; не распространять файлы системных шрифтов без прав. |
| Node.js, Python | Среда сборки/тестирования, не входят в игровой архив как исполняемые среды | https://github.com/nodejs/node/blob/main/LICENSE ; https://docs.python.org/3/license.html |
| Pillow, CairoSVG, Playwright, Chromium | Только локальные инструменты создания промоматериалов/тестов; исходники и бинарники библиотек не поставляются | https://github.com/python-pillow/Pillow ; https://github.com/Kozea/CairoSVG ; https://github.com/microsoft/playwright-python ; https://www.chromium.org/ . При отдельном распространении этих инструментов проверить лицензии конкретных версий и зависимостей. |

## Референсы (не зависимости)
README указывает только жанровые ориентиры. `Pavelgq/fight-game` на момент проверки помечен ISC; при фактическом копировании необходимо сохранить его уведомление и проверить права на отдельные ресурсы. У `fritzhuie/card-battler` и `kknd4eva/phaser-card-game` в просмотренных корнях репозиториев отдельной открытой лицензии не найдено: не копировать код или изображения без ясного разрешения. В проверенной игре не обнаружено подключений этих проектов; полного попарного поиска совпадений кода не проводилось.

- https://github.com/Pavelgq/fight-game
- https://github.com/fritzhuie/card-battler
- https://github.com/kknd4eva/phaser-card-game
- https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository

CookieRun и связанные бренды принадлежат соответствующим правообладателям; проект не заявляет официальной связи с ними. Не использовать сторонние логотипы, персонажей и маркетинговые материалы без разрешения.

## ИИ
Условия OpenAI: https://openai.com/policies/terms-of-use/ и, если применимо, https://openai.com/policies/eu-terms-of-use/ . Передача прав на результат в отношениях с OpenAI действует в пределах закона; она не гарантирует охраноспособность или уникальность каждого элемента. Сохранять историю человеческих творческих решений и доработок.
