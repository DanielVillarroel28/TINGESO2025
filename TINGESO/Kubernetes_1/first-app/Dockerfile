FROM openjdk:17
ARG JAR_FILE=target/first-app.jar
COPY ${JAR_FILE} first-app.jar
ENTRYPOINT ["java","-jar","/first-app.jar"]