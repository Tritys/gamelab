# Third-party notices / Сторонние компоненты
Проверено 12.12.2026 для Wyrmhearth Bakery 1.0.4.

## В поставляемой игре
- Yandex Games SDK: загружается платформой через `/sdk.js` в `src/platform.mjs`, файл SDK в ZIP не входит. Применяются условия Яндекса: https://yandex.ru/legal/licensegames/ru/ и https://yandex.ru/legal/yandexgames/ru/. Документация: https://yandex.ru/dev/games/doc/ru/sdk/sdk-about. Не распространять SDK отдельно без соответствующего разрешения.
- Системные шрифты: `system-ui`, `-apple-system`, Segoe UI, Georgia, sans-serif, serif. Файлы шрифтов не поставляются. Названия принадлежат соответствующим владельцам; разрешение на распространение самих файлов не предоставляется.
- Web Audio API, SVG, CSS, HTML, JavaScript: встроенные возможности браузера, отдельные реализации не поставляются.
- Яндекс Метрика: предусмотрен вызов `window.ym`, счётчик отключён (`data-metrica=0`); библиотека не поставляется. При подключении проверить условия сервиса и требования к персональным данным.

## Инструменты сборки и тестирования (не включены в игру)
- TypeScript (Microsoft), `^5.8.3` в package.json, Apache-2.0: https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt. AST используется только при сборке, код TypeScript не включается в выходной HTML.
- Playwright (Microsoft), Apache-2.0: https://github.com/microsoft/playwright/blob/main/LICENSE и https://github.com/microsoft/playwright/blob/main/NOTICE. Версия Python-пакета не закреплена. Браузеры и их зависимости не поставляются.
- Node.js (в основном MIT, отдельные компоненты имеют свои лицензии): https://github.com/nodejs/node/blob/main/LICENSE. Используется для сервера, сборки и тестов; исполняемые файлы не поставляются.
- Python (PSF License и лицензии отдельных компонентов): https://docs.python.org/3/license.html. Используется для SVG-генератора и браузерных тестов; интерпретатор не поставляется.

При последующем включении сторонних компонентов в дистрибутив нужно сохранить
полные применимые LICENSE/NOTICE, сведения об авторах и иные обязательные
уведомления. Данный перечень не заменяет оригинальные лицензии компонентов.

## Источники идей, не зависимости
- https://github.com/cmgdickinson/kitchen-alchemy-game — MIT по репозиторию.
- https://github.com/barezbaban/mini-market-game — MIT по репозиторию.
- https://github.com/nascarjake/cooktap — MIT заявлена в README; отдельный полный текст и атрибуция не подтверждены.
- https://github.com/jgordijn/cookieclicker — MIT заявлена в README; отдельный полный текст и атрибуция не подтверждены. Это сторонняя реализация, не лицензия на оригинальную Cookie Clicker или её ассеты.
В исходниках Wyrmhearth Bakery не обнаружено импортов этих проектов или их отдельных
ассетов; документация называет их источниками механик. Полное сравнение всех
исходников сторонних репозиториев и проверка цепочки прав не проводились.
Не заимствовать код/графику до проверки лицензии конкретного файла и правообладателя.

## Рекламные материалы 1.0.4
- Обложка и значок заново растеризованы из собственных SVG. Надписи обложки созданы шрифтом DejaVu Sans Bold из пакета fonts-dejavu-core; файл шрифта не распространяется. Лицензия: https://dejavu-fonts.github.io/License.html. Текст лицензии локального пакета в docs/DEJAVU-NOTICE.txt. Скрипт tools/draw-promo.py воспроизводит изображения при установленных Pillow, CairoSVG и шрифте.
- Искры, частицы, свечение и рамки создаются кодом CSS/JS, сторонние ассеты не загружаются.
