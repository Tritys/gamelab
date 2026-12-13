# Quasar Flavor Reactor 1.3.0 — сведения о сторонних компонентах
Проверено 12.12.2026 по исходному и релизному архивам.

| Компонент | Условия / источник | Присутствие |
|---|---|---|
| Yandex Games SDK | https://yandex.ru/legal/yandexgames/ ; https://yandex.ru/legal/licensegames/ | Только ссылка `<script src="/sdk.js">` в платформенной сборке. Сам SDK не включён в архив. Использовать на условиях платформы. |
| Системные шрифты | Условия производителя ОС/шрифта | CSS `system-ui,-apple-system,sans-serif`. Файлы шрифтов не поставляются. |
| DejaVu Sans | Bitstream Vera / DejaVu: https://dejavu-fonts.github.io/License.html | Имя шрифта в tools/art-pack.mjs и промо-SVG; файл шрифта не поставляется. Растровые надписи не равны распространению font software. |
| Unicode emoji | https://unicode.org/emoji/images.html | Рецептурные emoji и пиктограммы ежедневного груза/фестиваля удалены; остаются текстовые Unicode-символы, вид которых зависит от системного шрифта. Файлы чужих изображений не включены. |
| Node.js | MIT и лицензии включённых компонентов: https://github.com/nodejs/node/blob/main/LICENSE | Внешний инструмент, не включён в игру. |
| npm | Artistic-2.0 и лицензии компонентов: https://github.com/nodejs/node/blob/main/deps/npm/LICENSE | Внешний инструмент. В package.json отсутствуют зависимости. |
| Python и Chromium | https://docs.python.org/3/license.html ; https://chromium.googlesource.com/chromium/src/+/main/LICENSE | Внешние инструменты тестирования; не поставляются с игрой. |
| Playwright Python | Apache-2.0: https://github.com/microsoft/playwright-python/blob/main/LICENSE | Устанавливается отдельно для E2E. |
| GitHub Actions | MIT: https://github.com/actions/checkout ; https://github.com/actions/setup-node ; https://github.com/actions/setup-python | В workflow указаны checkout@v4, setup-node@v4, setup-python@v5. Код самих actions не поставляется. |

Указанные ссылки документируют использование; это не попытка перелицензировать внешние компоненты. Если в будущем в архив будут добавлены копии библиотек, шрифтов или иных материалов, необходимо отдельно проверить точные версии, полный текст лицензий, атрибуцию и условия распространения.

Графика, код и тексты игры разрабатывались с помощью ChatGPT. Условия OpenAI: https://openai.com/policies/terms-of-use/ ; https://openai.com/policies/eu-terms-of-use/ . Это сведения о происхождении, а не утверждение о наличии исключительных авторских прав на любой автоматически созданный элемент. Не обнаружено включённых файлов из ранее упомянутых в обсуждении репозиториев-ориентиров; сравнение всех внешних репозиториев на совпадение не выполнялось.

CairoSVG (LGPL-3.0-or-later, https://github.com/Kozea/CairoSVG) применён отдельно для растеризации промо-SVG; его код и библиотеки не поставляются.
