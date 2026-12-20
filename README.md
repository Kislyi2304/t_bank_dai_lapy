# Pet shelter API

Use Java 21 and Maven 3.9. From the project root, run `mvn spring-boot:run` and open [Swagger UI](http://localhost:8080/swagger-ui.html). H2 starts with six pets and resets on restart. Run the smoke test with `mvn test`.

If you use IntelliJ IDEA on macOS and need its bundled Java 21 and Maven, run these first in the same terminal.

```sh
export JAVA_HOME="/Applications/IntelliJ IDEA.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin:$PATH"
```

## Endpoints

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/pets` | Create a pet (201) |
| GET | `/api/pets/{id}` | Get a pet |
| GET | `/api/pets` | List pets, optionally filtering by `city` (case-insensitive), `minAge` and `maxAge` (inclusive) |
| PUT | `/api/pets/{id}` | Replace all three fields |
| DELETE | `/api/pets/{id}` | Delete a pet (204) |

POST and PUT require a nonblank city, an integer age of 0 or more, and a nonblank description of up to 2,000 characters. Invalid input returns 400 and missing pets return 404.

```sh
curl -X POST http://localhost:8080/api/pets \
  -H 'Content-Type: application/json' \
  -d '{"city":"Minsk","age":3,"description":"A friendly terrier"}'

curl 'http://localhost:8080/api/pets?city=Minsk&minAge=2&maxAge=4'
```

## Optional PostgreSQL

Create a database, set `DB_URL`, `DB_USER` and `DB_PASSWORD` as needed, then run `mvn spring-boot:run -Dspring-boot.run.profiles=postgres`. Defaults are in `application-postgres.yml`. This profile skips sample data.
