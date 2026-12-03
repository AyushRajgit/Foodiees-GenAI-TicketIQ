FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend-build
WORKDIR /app
COPY foodiees/pom.xml ./pom.xml
RUN mvn -B -q dependency:go-offline
COPY foodiees/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static
RUN mvn -B -q -Dmaven.test.skip=true package

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
COPY --from=backend-build --chown=spring:spring /app/target/foodiees-0.0.1-SNAPSHOT.jar /app/app.jar
COPY --chown=spring:spring docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod 0555 /app/docker-entrypoint.sh
USER spring:spring
EXPOSE 10000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
