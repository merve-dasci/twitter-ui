# 🐦 Twitter Clone

A full-stack Twitter clone application built with **React** (Frontend) and **Spring Boot** (Backend).

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?style=flat-square&logo=spring-boot)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=flat-square&logo=jsonwebtokens)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.0-06B6D4?style=flat-square&logo=tailwindcss)

## 📸 Screenshots

| Login Page | Home Page | Tweet |
|------------|-----------|-------|
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Tweet](docs/screenshots/tweet.png) |

## ✨ Features

### User Features
- 🔐 **User Authentication** - Register, Login, Logout with JWT
- 📝 **Tweet Management** - Create, Edit, Delete tweets
- 💬 **Comments** - Add comments to tweets
- ❤️ **Likes** - Like/Unlike tweets
- 🔄 **Retweets** - Retweet functionality
- 👤 **User Profiles** - View user profiles and their tweets

### Security Features
- 🔒 **JWT Authentication** - Secure token-based authentication
- 🔑 **Password Hashing** - BCrypt encryption for passwords
- 🛡️ **CORS Protection** - Cross-Origin Resource Sharing configured
- 🚫 **Route Protection** - Protected routes for authenticated users only
- ⏱️ **Token Expiration** - Automatic token expiration (15 minutes)

## 🏗️ Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│   React App     │◄───────►│  Spring Boot    │◄───────►│   PostgreSQL    │
│   (Frontend)    │  REST   │   (Backend)     │   JPA   │   (Database)    │
│                 │   API   │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │                           │
        │                           │
   TailwindCSS               Spring Security
   React Router                   JWT
   Axios                        BCrypt
```

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI Library |
| React Router 7 | Client-side routing |
| Axios | HTTP client |
| TailwindCSS 4 | Styling |
| Vite | Build tool |

### Backend
| Technology | Purpose |
|------------|---------|
| Spring Boot 3.2 | Framework |
| Spring Security | Authentication & Authorization |
| Spring Data JPA | Database access |
| JWT (jjwt) | Token-based auth |
| PostgreSQL | Database |
| Lombok | Boilerplate reduction |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Java 17+
- PostgreSQL 15+
- Maven 3.8+

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/twitter-clone.git
   cd twitter-clone/twitter-api
   ```

2. **Configure database**
   ```properties
   # src/main/resources/application.properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/twitter_db
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

3. **Set JWT secret (use environment variable in production)**
   ```properties
   jwt.secret=your_base64_encoded_secret_key
   jwt.access-token.expiration=900000
   ```

4. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd twitter-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   # .env.development
   VITE_API_URL=http://localhost:8080
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   ```
   http://localhost:5177
   ```

## 📁 Project Structure

### Frontend
```
twitter-ui/
├── src/
│   ├── api/              # API services
│   │   ├── apiClient.js  # Axios configuration
│   │   ├── authService.js
│   │   ├── tweetService.js
│   │   ├── commentService.js
│   │   └── likeService.js
│   ├── components/       # Reusable components
│   │   ├── Header.jsx
│   │   ├── TweetForm.jsx
│   │   ├── TweetList.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/          # React Context
│   │   ├── AuthContext.jsx
│   │   └── useAuth.js
│   ├── pages/            # Page components
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   └── main.jsx
├── .env.development
├── package.json
└── vite.config.js
```

### Backend
```
twitter-api/
├── src/main/java/com/merve/twitter/
│   ├── config/           # Configuration
│   │   ├── SecurityConfig.java
│   │   └── CorsConfig.java
│   ├── controller/       # REST Controllers
│   │   ├── AuthController.java
│   │   ├── TweetController.java
│   │   └── CommentController.java
│   ├── dto/              # Data Transfer Objects
│   │   ├── request/
│   │   └── response/
│   ├── entity/           # JPA Entities
│   │   ├── User.java
│   │   ├── Tweet.java
│   │   └── Comment.java
│   ├── exception/        # Exception handling
│   ├── repository/       # JPA Repositories
│   ├── security/         # JWT & Security
│   │   ├── JwtService.java
│   │   └── JwtAuthenticationFilter.java
│   └── service/          # Business logic
└── pom.xml
```

## 🔐 Security Implementation

### Authentication Flow
```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │     │  Server  │     │    DB    │
└────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │
     │  POST /login   │                │
     │  (email, pwd)  │                │
     │───────────────►│                │
     │                │  Find User     │
     │                │───────────────►│
     │                │◄───────────────│
     │                │                │
     │                │ Verify Password│
     │                │ (BCrypt)       │
     │                │                │
     │                │ Generate JWT   │
     │  JWT Token     │                │
     │◄───────────────│                │
     │                │                │
     │  GET /tweets   │                │
     │  + Bearer Token│                │
     │───────────────►│                │
     │                │ Validate JWT   │
     │                │                │
     │  Tweet Data    │                │
     │◄───────────────│                │
```

### Security Measures
- ✅ **Password Hashing**: BCrypt with salt
- ✅ **JWT Tokens**: Signed with HS256 algorithm
- ✅ **Token Expiration**: 15 minutes
- ✅ **Stateless Sessions**: No server-side session storage
- ✅ **CORS Configuration**: Restricted origins
- ✅ **Input Validation**: Jakarta Validation annotations
- ✅ **SQL Injection Prevention**: JPA/Hibernate parameterized queries

## 📝 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login user | ❌ |

### Tweets
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/tweet` | Get all tweets | ❌ |
| GET | `/tweet/{id}` | Get tweet by ID | ❌ |
| POST | `/tweet` | Create tweet | ✅ |
| PUT | `/tweet/{id}` | Update tweet | ✅ |
| DELETE | `/tweet/{id}` | Delete tweet | ✅ |

### Comments
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/comment/findByTweetId` | Get comments | ❌ |
| POST | `/comment` | Add comment | ✅ |
| DELETE | `/comment/{id}` | Delete comment | ✅ |

### Likes
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/like` | Like tweet | ✅ |
| DELETE | `/like/{id}` | Unlike tweet | ✅ |

## 🧪 Testing

### Run Backend Tests
```bash
cd twitter-api
mvn test
```

### Run Frontend Tests
```bash
cd twitter-ui
npm test
```

## 🚀 Deployment

### Docker (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Manual Deployment
1. Build frontend: `npm run build`
2. Build backend: `mvn clean package`
3. Deploy JAR file and static assets to server

## 🗺️ Roadmap

- [ ] Refresh Token implementation
- [ ] Rate Limiting
- [ ] User profile pictures
- [ ] Follow/Unfollow functionality
- [ ] Direct Messages
- [ ] Notifications
- [ ] Search functionality
- [ ] Hashtag support
- [ ] Media uploads (images, videos)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Betül**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

## 🙏 Acknowledgments

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [TailwindCSS](https://tailwindcss.com)
- [JWT.io](https://jwt.io)

---

⭐ **If you found this project helpful, please give it a star!** ⭐
