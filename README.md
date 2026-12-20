# Pet shelter API

Use Java 21 and Maven 3.9. From the project root, run `mvn spring-boot:run` and open [Swagger UI](http://localhost:8080/swagger-ui.html). H2 starts with six pets and resets on restart. Run the smoke test with `mvn test`.

If you use IntelliJ IDEA on macOS and need its bundled Java 21 and Maven, run these first in the same terminal.

```sh
export JAVA_HOME="/Applications/IntelliJ IDEA.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin:$PATH"
```

## Docker

Start Docker Desktop. In the directory containing `pom.xml` and `Dockerfile`, run the following commands. Docker builds the JAR and runs the smoke test using Java 21 and Maven.

```sh
docker build -t pet-shelter .
docker run -d --name pet-shelter -p 127.0.0.1:8081:8080 pet-shelter
```

Open [Swagger UI](http://127.0.0.1:8081/swagger-ui.html) or [list pets](http://127.0.0.1:8081/api/pets). Port 8081 keeps the container separate from a local server on port 8080. H2 resets each time the app starts.

```sh
docker logs -f pet-shelter  # Ctrl+C exits the log view
docker stop pet-shelter
docker start pet-shelter
```

After code changes, remove the old container with `docker rm -f pet-shelter` and repeat the build and run commands.

## Endpoints

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/pets` | Create a pet (201) |
| GET | `/api/pets/{id}` | Get a pet |
| GET | `/api/pets` | List pets, optionally filtering by `city` (case-insensitive), `minAge` and `maxAge` (inclusive) |
| PUT | `/api/pets/{id}` | Replace all four fields |
| DELETE | `/api/pets/{id}` | Delete a pet (204) |

POST and PUT require a nonblank name and city, an integer age of 0 or more, and a nonblank description of up to 2,000 characters. Invalid input returns 400 and missing pets return 404.

```sh
curl -X POST http://localhost:8080/api/pets \
  -H 'Content-Type: application/json' \
  -d '{"name":"Max","city":"Minsk","age":3,"description":"A friendly terrier"}'

curl 'http://localhost:8080/api/pets?city=Minsk&minAge=2&maxAge=4'
```

## Optional PostgreSQL

Create a database, set `DB_URL`, `DB_USER` and `DB_PASSWORD` as needed, then run `mvn spring-boot:run -Dspring-boot.run.profiles=postgres`. Defaults are in `application-postgres.yml`. This profile skips sample data.
