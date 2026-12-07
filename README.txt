Загрузите содержимое папки в репозиторий GitHub (замена файлов): index.html, app.js, sw.js, version.json, manifest.webmanifest, icon-192.png, icon-512.png.
При каждом обновлении меняйте номер версии В ДВУХ местах одинаково: version.json и первая строка app.js (APP_VERSION).
Google Client ID уже вписан в app.js (тот же, что у тайм-трекера; данные на Диске лежат в файлах с префиксом f_ и не пересекаются с тайм-трекером).
Адрес сайта на github.io должен быть в Authorized JavaScript origins этого Client ID (если тайм-трекер на том же домене username.github.io, уже настроено).
