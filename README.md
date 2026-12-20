# Дай Лапу

**Онлайн-демо:** [https://dai-lapu.onrender.com/](https://dai-lapu.onrender.com/)

Сайт для поиска питомцев и помощи приютам. Для быстрого запуска на Windows и macOS достаточно Docker Desktop. Для разработки можно запустить проект через Maven и Node.js.

Откройте терминал в корне проекта, где лежат `compose.yaml` и `pom.xml`. В IntelliJ IDEA для этого откройте **Terminal**. Выберите один способ запуска.

| Способ | Сайт | Кабинет приюта | Swagger UI |
| --- | --- | --- | --- |
| Онлайн-демо (Render) | [dai-lapu.onrender.com](https://dai-lapu.onrender.com/) | [Кабинет](https://dai-lapu.onrender.com/admin) | [Swagger](https://dai-lapu.onrender.com/swagger-ui.html) |
| Docker Compose | [Сайт на 8081](http://127.0.0.1:8081/) | [Кабинет](http://127.0.0.1:8081/admin) | [Swagger](http://127.0.0.1:8081/swagger-ui.html) |
| Maven или JAR | [Сайт на 8080](http://localhost:8080/) | [Кабинет](http://localhost:8080/admin) | [Swagger](http://localhost:8080/swagger-ui.html) |

## Быстрый запуск через Docker Compose

Запустите Docker Desktop и дождитесь готовности Docker Engine. На Windows используйте Linux-контейнеры. Команда одинаковая в PowerShell и терминале macOS.

```sh
docker compose up -d --build
```

Откройте [сайт](http://127.0.0.1:8081/) после запуска Spring Boot. После изменения кода повторите команду сборки.

- `docker compose ps` показывает состояние контейнера.
- `docker compose logs -f app` показывает логи. Нажмите Ctrl+C, чтобы выйти из просмотра.
- `docker compose down` останавливает проект и сохраняет данные.

Compose хранит H2 и пароль в томе `pet-shelter-data`. Это тот же том, что и при запуске через `docker run -v pet-shelter-data:/app/data`. Локальная папка `./data` при запуске из IDEA хранится отдельно. **Команда `docker compose down -v` удаляет том вместе с данными.**

### Если порт 8081 занят

Выполните `docker ps` и проверьте столбец `PORTS`. Если порт 8081 занимает старый контейнер `pet-shelter`, созданный через `docker run`, остановите его и повторите запуск.

```sh
docker stop pet-shelter
docker compose up -d --build
```

Если порт занят другим приложением, найдите его командой для своей системы и закройте через его интерфейс. Затем повторите запуск Compose.

**Windows PowerShell**

```powershell
Get-NetTCPConnection -LocalPort 8081 -State Listen | ForEach-Object { Get-Process -Id $_.OwningProcess }
```

**macOS**

```sh
lsof -nP -iTCP:8081 -sTCP:LISTEN
```

## Запуск без Docker

Установите JDK 21, Maven 3.9 и Node.js 22 с npm. Проверьте версии командами `java -version`, `mvn -v` и `node -v`. В выводе `mvn -v` должна быть Java 21.

### Windows (PowerShell)

Если терминал открыт вне проекта, перейдите в его папку, например `Set-Location "$HOME\IdeaProjects\t_bank_dai_lapy"`.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ..
mvn spring-boot:run
```

`npm.cmd` работает и тогда, когда PowerShell блокирует `npm.ps1`. Если система не находит Maven, добавьте папку `bin` установленного Maven в `Path`. Укажите в `JAVA_HOME` папку JDK 21 без `\bin` и откройте новый терминал.

### macOS (Терминал)

Если Java 21 и Maven входят в вашу установку IntelliJ IDEA, можно использовать их в текущем терминале.

```sh
export JAVA_HOME="/Applications/IntelliJ IDEA.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin:$PATH"
```

В корне проекта выполните команды сборки и запуска.

```sh
cd frontend
npm ci
npm run build
cd ..
mvn spring-boot:run
```

### После запуска на Windows или macOS

Откройте [сайт](http://localhost:8080/). Чтобы остановить сервер, нажмите Ctrl+C. Если интерфейс не менялся, для следующего запуска достаточно `mvn spring-boot:run`.

**Разработка интерфейса.** Оставьте Spring Boot на порту 8080. Во втором терминале откройте папку `frontend` и выполните `npm.cmd run dev` на Windows или `npm run dev` на macOS. [Vite](http://localhost:5173/) передаёт запросы `/api` на порт 8080. Для API в Docker добавьте `VITE_API_URL=http://127.0.0.1:8081/api` в `frontend/.env.local` и перезапустите Vite.

**Сборка JAR.** После сборки React выполните `mvn clean package` в корне проекта. Maven запустит тест и упакует сайт с API в `target/pet-shelter-0.0.1-SNAPSHOT.jar`. На компьютере с Java 21 откройте папку с этим файлом и выполните `java -jar pet-shelter-0.0.1-SNAPSHOT.jar`.

## Демо

В кабинете приюта нажмите «Быстрый демо-вход». Добавьте питомца, поменяйте статус, откройте каталог. В карточке можно оставить заявку или поддержать сбор. На другом устройстве, подключённом к тому же серверу, обновите страницу для получения изменений.

Нажмите закладку на фото или отправьте заявку на знакомство. Откройте «Мне интересны» в [локальном кабинете](http://localhost:8080/admin?tab=interests) или [кабинете в Docker](http://127.0.0.1:8081/admin?tab=interests) и войдите в кабинет. Гостевые закладки перейдут в выбранный профиль. Быстрый вход открывает единый профиль `vol-demo` для всех устройств. Для отдельного списка войдите с другим тестовым email. Закладки хранятся в таблице `pet_interests`. Снятие закладки сохраняет заявку и отметку приюта.

Демо-вход хранится в браузере. На сервере нет авторизации. Все участники могут читать заявки и менять данные. Используйте вымышленные контакты и запускайте демо только в доверенной сети. Платежи и отправка сообщений имитируются.

## Хранение данных

По умолчанию H2 сохраняет питомцев, закладки, заявки, пожертвования и расходы в `./data/shelter.mv.db` относительно рабочей папки процесса. Запускайте JAR из одной и той же папки или задайте постоянный абсолютный путь в `SHELTER_DATA_DIR`. При переносе остановите приложение и скопируйте всю папку данных, включая скрытый файл пароля. Из старой базы в памяти данные после её остановки восстановить нельзя.

На первом запуске создаётся пользователь `shelter` со случайным паролем из файла `data/.h2-password`. Можно задать собственный `H2_PASSWORD` до создания базы и передавать его при каждом запуске. Смена переменной не меняет пароль существующей БД. Храните каталог данных вне Git.

Hibernate обновляет таблицы через `ddl-auto=update`. SQL-скрипты, если добавлены, выполняются после создания схемы. `DemoSeeder` загружает восемь питомцев и связанные записи из `demo.json` в пустую базу одной транзакцией. Для запуска без примеров задайте `SHELTER_SEED=false` до первого запуска.

| Профиль | Назначение |
| --- | --- |
| По умолчанию | Файловая H2, консоль выключена |
| `local` | Та же БД с [консолью H2](http://127.0.0.1:8080/h2-console/) на 127.0.0.1 |
| `memory` | Временная H2 с `DB_CLOSE_DELAY=-1`. При остановке JVM данные удаляются. Этот профиль использует `mvn test` |
| `postgres` | Внешний PostgreSQL без демоданных и консоли H2 |

Для консоли запустите `mvn spring-boot:run "-Dspring-boot.run.profiles=local"`. Укажите JDBC URL `jdbc:h2:file:./data/shelter`, логин `shelter` и пароль из файла или переменной. Если изменили путь к каталогу, используйте его в JDBC URL.

### PostgreSQL без Docker

Создайте базу `shelter` в PostgreSQL и дайте пользователю доступ к ней. Остановите запущенную копию Spring Boot. В корне проекта выполните команды для своей системы. Для другого адреса измените `DB_URL`. Переключение профиля не переносит данные из H2.

**Windows PowerShell**

```powershell
$cred = Get-Credential -Message "Пользователь и пароль PostgreSQL"
$env:DB_USER = $cred.UserName
$env:DB_PASSWORD = $cred.GetNetworkCredential().Password
$env:DB_URL = "jdbc:postgresql://localhost:5432/shelter"
mvn spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

**macOS**

```sh
export DB_USER="postgres"
export DB_URL="jdbc:postgresql://localhost:5432/shelter"
echo "Введите пароль PostgreSQL и нажмите Enter"
read -rs DB_PASSWORD
export DB_PASSWORD
mvn spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

Если используете готовый JAR, в том же терминале вместо команды Maven выполните `java -jar target/pet-shelter-0.0.1-SNAPSHOT.jar --spring.profiles.active=postgres`.

## API

| Метод | Путь | Действие |
| --- | --- | --- |
| GET, POST | `/api/pets` | Каталог с фильтрами `city`, `minAge`, `maxAge` или создание карточки |
| GET, PUT, DELETE | `/api/pets/{id}` | Чтение, замена данных карточки, удаление |
| PATCH | `/api/pets/{id}` | Смена статуса (`status`) или отметки «Есть желающие» (`hasInterest`) |
| POST | `/api/pets/{id}/adopt` | Демо-заявка на знакомство |
| GET, PATCH | `/api/adoptions` (GET), `/api/adoptions/{id}` (PATCH) | Заявки и изменение статуса |
| GET | `/api/interests` | ID питомцев в списке профиля |
| PUT, DELETE | `/api/interests/{petId}` | Добавление или снятие закладки |
| POST | `/api/interests/claim` | Перенос закладок гостя (`guestId`) в профиль |
| GET, POST | `/api/donations` | Список и добавление демо-пожертвований |
| GET, POST | `/api/expenses` | Список и добавление расходов |

Для запросов к `/api/interests` передайте заголовок `X-Demo-Profile`, например со значением `vol-demo`. Для автоматического добавления питомца при подаче заявки укажите `profileId` в теле запроса. Идентификатор профиля используется только для демо, доступ к спискам не защищён паролем.

Чекбокс «Есть желающие забрать в семью» можно переключить в кабинете приюта или запросом `PATCH /api/pets/{id}` с телом `{"hasInterest":true}` или `{"hasInterest":false}`. Новая или одобренная заявка включает отметку. При снятии отметки сохраняются статус питомца и общее число заявок `interestCount`.

Обязательны имя, город, возраст в полных годах от нуля и описание до 2000 символов. Интерфейс дополнительно передаёт точный возраст в месяцах через `ageMonths`. Фильтры возраста включают обе границы.

### Создание питомца и поиск по городу и возрасту

Примеры рассчитаны на локальный сервер. Для Docker замените `http://localhost:8080` на `http://127.0.0.1:8081`.

**Windows PowerShell**

```powershell
$api = "http://localhost:8080/api/pets"
$pet = @{
    name = "Макс"
    city = "Минск"
    age = 1
    ageMonths = 17
    description = "Дружелюбный терьер"
    species = "dog"
} | ConvertTo-Json
$body = [System.Text.Encoding]::UTF8.GetBytes($pet)
Invoke-RestMethod -Uri $api -Method Post -ContentType "application/json; charset=utf-8" -Body $body

$city = [uri]::EscapeDataString("Минск")
Invoke-RestMethod -Uri "${api}?city=$city&minAge=1&maxAge=4"
```

**macOS**

```sh
curl -X POST http://localhost:8080/api/pets \
  -H 'Content-Type: application/json' \
  -d '{"name":"Макс","city":"Минск","age":1,"ageMonths":17,"description":"Дружелюбный терьер","species":"dog"}'

curl -G http://localhost:8080/api/pets --data-urlencode 'city=Минск' -d 'minAge=1&maxAge=4'
```
