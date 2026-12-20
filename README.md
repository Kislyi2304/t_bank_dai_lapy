# Дай Лапу

React и Spring Boot используют общий API. Откройте [сайт](http://localhost:8080/), [кабинет приюта](http://localhost:8080/admin) или [Swagger UI](http://localhost:8080/swagger-ui.html) после запуска.

## Запуск сайта и API

Понадобятся JDK 21, Maven 3.9 и Node.js 22 с npm. Выполните в корне проекта.

```sh
cd frontend
npm ci
npm run build
cd ..
mvn spring-boot:run
```

Для разработки можно запустить Spring без сборки React и выполнить `npm run dev` в папке `frontend` после `npm ci`. Откройте [Vite](http://localhost:5173/). Запросы к `/api` идут на порт 8080. Другой адрес задаётся в `frontend/.env.local` переменной `VITE_API_URL`, например `http://localhost:8081/api`.

После сборки React команда `mvn clean package` запустит тест и упакует сайт с API в один файл. Перенесите JAR на компьютер с Java 21 и запустите `java -jar pet-shelter-0.0.1-SNAPSHOT.jar` из папки с файлом. Для повторной сборки после изменений интерфейса сначала выполните `npm run build` в `frontend`.

В терминале macOS можно использовать Java 21 и Maven из IntelliJ IDEA, если они входят в вашу установку.

```sh
export JAVA_HOME="/Applications/IntelliJ IDEA.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin:$PATH"
```

## Docker

Docker собирает обе части из исходников. Запустите Docker Desktop и выполните команды в корне проекта.

```sh
docker build -t pet-shelter .
docker run -d --name pet-shelter -p 127.0.0.1:8081:8080 pet-shelter
```

Откройте [сайт](http://127.0.0.1:8081/) или [Swagger UI](http://127.0.0.1:8081/swagger-ui.html). Для просмотра логов используйте `docker logs -f pet-shelter`. При замене старого контейнера после сборки выполните `docker rm -f pet-shelter` перед повторным `docker run`. Данные в памяти старого контейнера будут потеряны.

## Демо

В кабинете приюта нажмите «Быстрый демо-вход». Добавьте питомца, поменяйте статус, откройте каталог. В карточке можно оставить заявку или поддержать сбор. На другом устройстве, подключённом к тому же серверу, обновите страницу для получения изменений.

Питомцы хранятся в H2. При запуске загружаются восемь карточек из `src/main/resources/demo.json`. Демо-заявки, пожертвования и расходы хранятся в памяти процесса. После перезапуска стандартная конфигурация возвращается к исходным данным. Демо-вход хранится в браузере. Авторизации на сервере нет, заявки видны всем участникам. Используйте вымышленные контакты. Списаний и отправки сообщений нет.

## API

| Метод | Путь | Действие |
| --- | --- | --- |
| GET, POST | `/api/pets` | Каталог с фильтрами `city`, `minAge`, `maxAge` или создание карточки |
| GET, PUT, DELETE | `/api/pets/{id}` | Чтение, замена данных карточки, удаление |
| PATCH | `/api/pets/{id}` | Смена статуса на `looking`, `reserved` или `adopted` |
| POST | `/api/pets/{id}/adopt` | Демо-заявка на знакомство |
| GET, PATCH | `/api/adoptions` (GET), `/api/adoptions/{id}` (PATCH) | Заявки и изменение статуса |
| GET, POST | `/api/donations` | Список и добавление демо-пожертвований |
| GET, POST | `/api/expenses` | Список и добавление расходов |

Обязательны имя, город, возраст в полных годах от нуля и описание до 2000 символов. Интерфейс дополнительно передаёт точный возраст в месяцах через `ageMonths`. Фильтры возраста включают обе границы.

```sh
curl -X POST http://localhost:8080/api/pets \
  -H 'Content-Type: application/json' \
  -d '{"name":"Макс","city":"Минск","age":1,"ageMonths":17,"description":"Дружелюбный терьер","species":"dog"}'

curl -G http://localhost:8080/api/pets --data-urlencode 'city=Минск' -d 'minAge=1&maxAge=4'
```

Для хранения питомцев в PostgreSQL создайте базу, задайте `DB_URL`, `DB_USER`, `DB_PASSWORD` и запустите `mvn spring-boot:run -Dspring-boot.run.profiles=postgres`. В этом профиле демоданные и консоль H2 отключены. Журнал демо-операций по-прежнему хранится в памяти.
