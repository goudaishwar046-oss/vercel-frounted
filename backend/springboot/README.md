# Spring Boot Backend (scholarship)

This module provides a simple Spring Boot backend for the scholarship portal.

Quick run (requires Maven):

```powershell
cd c:\Users\lenovo\OneDrive\Desktop\project\backend\springboot
mvn clean package
mvn spring-boot:run
```

If you don't have Maven installed, install it or add the Maven Wrapper (`mvnw`) to this project.

Endpoints:
- `POST /auth/register` -- register user (body: JSON user)
- `POST /auth/login` -- returns `access_token` and `user` (body: {email,password})
- `GET /scholarships` -- public list
- `POST /scholarships` -- admin only (JWT required)
- `GET /applications` -- returns student-specific apps or all for non-students
- `POST /applications` -- submit (uses JWT user id)
- `POST /applications/verify` -- institution/admin only
- `DELETE /applications/{id}` -- withdraw (students can withdraw their own)

JWT config in `application.properties` (`jwt.secret`, `jwt.expiration`).

Example login request (curl):

```bash
curl -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"adminpass"}'
```
# Spring Boot Skeleton

This is a minimal Spring Boot project skeleton. Build with Maven:

```bash
mvn -f backend/springboot/pom.xml clean package
java -jar backend/springboot/target/scholarship-0.0.1-SNAPSHOT.jar
```

The controller included is a placeholder to mirror Flask APIs.
