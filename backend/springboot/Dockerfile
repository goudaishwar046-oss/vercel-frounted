## Build stage
FROM maven:3.8-jdk-11 AS build
WORKDIR /workspace
COPY . /workspace
RUN mvn -DskipTests package

## Run stage
FROM openjdk:11-jre-slim
WORKDIR /app
COPY --from=build /workspace/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
