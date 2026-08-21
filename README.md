# Distributed Social Microservices System

A full-stack, distributed microservices architecture built with **Java 17/25**, **Spring Boot 3.3.4**, **Spring Cloud (Eureka, Gateway, Config Server, OpenFeign)**, **Apache Kafka (KRaft mode - Single Broker)**, **MySQL**, and a modern **React (Vite)** single-page application.

---

## 🏗️ Architecture & Service Matrix

| Service | Port | Database / Broker | Key Responsibilities |
|---|---|---|---|
| **Config Server** | `8888` | Native Repo | Centralized `.properties` configuration management |
| **Eureka Server** | `8761` | Discovery Registry | Netflix Eureka service registration & discovery |
| **API Gateway** | `8080` | Spring Cloud Gateway | Unified routing (`/api/*`), CORS management, Load balancing |
| **User Service** | `8081` | MySQL (`user_db`) | User profiles, registration, account queries |
| **Post Service** | `8082` | MySQL (`post_db`) | Post creation, feed listings, OpenFeign client to User Service |
| **Comment Service** | `8083` | MySQL (`comment_db`) | Post comments, OpenFeign client, Kafka Producer (`notification-events`) |
| **Like Service** | `8084` | MySQL (`like_db`) | Post likes & unlikes, OpenFeign client, Kafka Producer (`notification-events`) |
| **Notification Service** | `8085` | MySQL (`notification_db`) | Real-time alerts, Kafka Consumer (`notification-events`), Unread tracking |
| **Kafka Broker** | `9092` | KRaft (Single Node) | Asynchronous event streaming (No ZooKeeper required) |
| **Frontend UI** | `5173` | React 18 + Vite | Modern Glassmorphism Social UI with live switcher and feed |

---

## 📂 Project Structure

```
social-microservices-app/
├── database/
│   └── init-databases.sql              # MySQL initialization script for 5 databases
├── config-server/                      # Config Server (Port 8888) - Standalone pom.xml
│   └── src/main/resources/
│       ├── application.properties
│       └── shared-config/
├── eureka-server/                      # Eureka Discovery Server (Port 8761) - Standalone pom.xml
├── api-gateway/                        # Spring Cloud API Gateway (Port 8080) - Standalone pom.xml
├── user-service/                       # User Microservice (Port 8081) - Standalone pom.xml
├── post-service/                       # Post Microservice (Port 8082) - Standalone pom.xml
├── comment-service/                    # Comment Microservice (Port 8083) - Standalone pom.xml
├── like-service/                       # Like Microservice (Port 8084) - Standalone pom.xml
├── notification-service/               # Notification Microservice (Port 8085) - Standalone pom.xml
└── frontend/                           # React Frontend (Port 5173)
```

---

## 🚀 How to Run the Application

### 1. Initialize MySQL Databases
Run the SQL script `database/init-databases.sql` against your local MySQL instance (`localhost:3306` with credentials `root` / `root` or as configured in `application.properties`):
```sql
SOURCE database/init-databases.sql;
```

### 2. Start Kafka in KRaft Mode (Single Broker)
If running standalone Apache Kafka locally on Windows:
1. Generate a Cluster ID:
   ```cmd
   bin\windows\kafka-storage.bat random-uuid
   ```
2. Format Log Directories:
   ```cmd
   bin\windows\kafka-storage.bat format -t <UUID> -c config\kraft\server.properties
   ```
3. Start Kafka Server:
   ```cmd
   bin\windows\kafka-server-start.bat config\kraft\server.properties
   ```
*(Note: Spring Boot services include graceful fallbacks if Kafka is starting)*

### 3. Start Microservices in Order
Run each service in a separate terminal:

1. **Config Server** (Port 8888):
   ```cmd
   cd config-server
   mvn spring-boot:run
   ```
2. **Eureka Server** (Port 8761):
   ```cmd
   cd eureka-server
   mvn spring-boot:run
   ```
3. **Domain Microservices** (Ports 8081 - 8085):
   ```cmd
   cd user-service && mvn spring-boot:run
   cd post-service && mvn spring-boot:run
   cd comment-service && mvn spring-boot:run
   cd like-service && mvn spring-boot:run
   cd notification-service && mvn spring-boot:run
   ```
4. **API Gateway** (Port 8080):
   ```cmd
   cd api-gateway
   mvn spring-boot:run
   ```

### 4. Start React Frontend
```cmd
cd frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🌐 End-to-End API Testing via Gateway (`http://localhost:8080`)

- **Create User**: `POST http://localhost:8080/api/users`
  ```json
  {
    "username": "sarah_codes",
    "email": "sarah@example.com",
    "fullName": "Sarah Chen",
    "bio": "Cloud Architect"
  }
  ```
- **Create Post**: `POST http://localhost:8080/api/posts`
  ```json
  {
    "userId": 1,
    "username": "sarah_codes",
    "title": "Welcome to Microservices Social!",
    "content": "Exploring Spring Cloud, OpenFeign, and Kafka KRaft.",
    "tag": "tech"
  }
  ```
- **Toggle Like**: `POST http://localhost:8080/api/likes/toggle`
  ```json
  {
    "postId": 1,
    "postAuthorId": 1,
    "userId": 2,
    "username": "alex_dev"
  }
  ```
- **Get Notifications**: `GET http://localhost:8080/api/notifications/user/1`
