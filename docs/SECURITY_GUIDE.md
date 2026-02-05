# 🔐 Spring Boot Backend Güvenlik Rehberi

Bu döküman, Twitter clone projeniz için profesyonel bir backend güvenlik yapısı oluşturmanıza yardımcı olacaktır.

## 📋 İçindekiler

1. [Gerekli Bağımlılıklar](#gerekli-bağımlılıklar)
2. [JWT Yapılandırması](#jwt-yapılandırması)
3. [Security Configuration](#security-configuration)
4. [CORS Yapılandırması](#cors-yapılandırması)
5. [Controller Örnekleri](#controller-örnekleri)
6. [Best Practices](#best-practices)

---

## 1. Gerekli Bağımlılıklar (pom.xml)

```xml
<dependencies>
    <!-- Spring Security -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    
    <!-- JWT Library -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.12.3</version>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-impl</artifactId>
        <version>0.12.3</version>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-jackson</artifactId>
        <version>0.12.3</version>
        <scope>runtime</scope>
    </dependency>
    
    <!-- Validation -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
</dependencies>
```

---

## 2. JWT Yapılandırması

### application.yml

```yaml
spring:
  application:
    name: twitter-api

# JWT Ayarları
jwt:
  secret: ${JWT_SECRET:your-256-bit-secret-key-here-make-it-long-and-random}
  access-token:
    expiration: 900000      # 15 dakika (milisaniye)
  refresh-token:
    expiration: 604800000   # 7 gün (milisaniye)

# CORS Ayarları
cors:
  allowed-origins: http://localhost:5173,http://localhost:3000
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS
  allowed-headers: "*"
  allow-credentials: true
```

### JwtService.java

```java
package com.yourproject.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.access-token.expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token.expiration}")
    private long refreshTokenExpiration;

    // ============================================
    // TOKEN OLUŞTURMA
    // ============================================
    
    public String generateAccessToken(UserDetails userDetails) {
        return generateAccessToken(new HashMap<>(), userDetails);
    }

    public String generateAccessToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return buildToken(extraClaims, userDetails, accessTokenExpiration);
    }

    public String generateRefreshToken(UserDetails userDetails) {
        return buildToken(new HashMap<>(), userDetails, refreshTokenExpiration);
    }

    private String buildToken(Map<String, Object> extraClaims, UserDetails userDetails, long expiration) {
        return Jwts.builder()
                .claims(extraClaims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSignInKey(), Jwts.SIG.HS256)
                .compact();
    }

    // ============================================
    // TOKEN DOĞRULAMA
    // ============================================
    
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    // ============================================
    // TOKEN'DAN BİLGİ ÇIKARMA
    // ============================================
    
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSignInKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
```

---

## 3. Security Configuration

### SecurityConfig.java

```java
package com.yourproject.config;

import com.yourproject.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    // Herkese açık endpoint'ler
    private static final String[] PUBLIC_ENDPOINTS = {
            "/api/auth/**",
            "/api/public/**",
            "/swagger-ui/**",
            "/v3/api-docs/**"
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // CSRF'i devre dışı bırak (JWT kullandığımız için gerekli değil)
            .csrf(AbstractHttpConfigurer::disable)
            
            // Yetkilendirme kuralları
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                .anyRequest().authenticated()
            )
            
            // Stateless session (JWT için gerekli)
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            
            // Authentication provider
            .authenticationProvider(authenticationProvider)
            
            // JWT Filter'ı ekle
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
```

### JwtAuthenticationFilter.java

```java
package com.yourproject.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        // Auth endpoint'leri için filter'ı atla
        if (request.getServletPath().contains("/api/auth")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Authorization header'ından token al
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        jwt = authHeader.substring(7);
        
        try {
            userEmail = jwtService.extractUsername(jwt);
        } catch (Exception e) {
            filterChain.doFilter(request, response);
            return;
        }

        // Kullanıcı henüz authenticate edilmemişse
        if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);
            
            if (jwtService.isTokenValid(jwt, userDetails)) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        
        filterChain.doFilter(request, response);
    }
}
```

---

## 4. CORS Yapılandırması

### CorsConfig.java

```java
package com.yourproject.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
public class CorsConfig {

    @Value("${cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // İzin verilen origin'ler (frontend URL'leri)
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins.split(",")));
        
        // İzin verilen HTTP metodları
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        
        // İzin verilen header'lar
        configuration.setAllowedHeaders(List.of("*"));
        
        // Cookie'lerin gönderilmesine izin ver
        configuration.setAllowCredentials(true);
        
        // Preflight cache süresi (saniye)
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        
        return source;
    }
}
```

SecurityConfig'e CORS ekleyin:

```java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        // ... diğer ayarlar
```

---

## 5. Controller Örnekleri

### AuthController.java

```java
package com.yourproject.controller;

import com.yourproject.dto.*;
import com.yourproject.service.AuthenticationService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationService authService;

    // ============================================
    // KAYIT
    // ============================================
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.ok(authService.register(request));
    }

    // ============================================
    // GİRİŞ
    // ============================================
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthResponse authResponse = authService.authenticate(request);
        
        // Refresh token'ı HttpOnly cookie olarak set et
        Cookie refreshTokenCookie = new Cookie("refreshToken", authResponse.getRefreshToken());
        refreshTokenCookie.setHttpOnly(true);  // JavaScript erişemez
        refreshTokenCookie.setSecure(true);    // Sadece HTTPS üzerinden
        refreshTokenCookie.setPath("/api/auth/refresh");
        refreshTokenCookie.setMaxAge(7 * 24 * 60 * 60); // 7 gün
        refreshTokenCookie.setAttribute("SameSite", "Strict");
        
        response.addCookie(refreshTokenCookie);
        
        // Response'dan refresh token'ı çıkar (sadece cookie'de olacak)
        authResponse.setRefreshToken(null);
        
        return ResponseEntity.ok(authResponse);
    }

    // ============================================
    // TOKEN YENİLEME
    // ============================================
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(
            @CookieValue(name = "refreshToken", required = false) String refreshToken,
            HttpServletResponse response
    ) {
        if (refreshToken == null) {
            return ResponseEntity.status(401).build();
        }
        
        AuthResponse authResponse = authService.refreshToken(refreshToken);
        
        // Yeni refresh token cookie'si
        Cookie newRefreshTokenCookie = new Cookie("refreshToken", authResponse.getRefreshToken());
        newRefreshTokenCookie.setHttpOnly(true);
        newRefreshTokenCookie.setSecure(true);
        newRefreshTokenCookie.setPath("/api/auth/refresh");
        newRefreshTokenCookie.setMaxAge(7 * 24 * 60 * 60);
        newRefreshTokenCookie.setAttribute("SameSite", "Strict");
        
        response.addCookie(newRefreshTokenCookie);
        authResponse.setRefreshToken(null);
        
        return ResponseEntity.ok(authResponse);
    }

    // ============================================
    // ÇIKIŞ
    // ============================================
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = "refreshToken", required = false) String refreshToken,
            HttpServletResponse response
    ) {
        // Refresh token'ı invalidate et (opsiyonel: DB'den sil)
        if (refreshToken != null) {
            authService.revokeRefreshToken(refreshToken);
        }
        
        // Cookie'yi sil
        Cookie cookie = new Cookie("refreshToken", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/api/auth/refresh");
        cookie.setMaxAge(0);
        
        response.addCookie(cookie);
        
        return ResponseEntity.ok().build();
    }
}
```

### DTO'lar

```java
// RegisterRequest.java
@Data
public class RegisterRequest {
    @NotBlank(message = "Kullanıcı adı zorunludur")
    @Size(min = 3, max = 50)
    private String username;
    
    @NotBlank(message = "Email zorunludur")
    @Email(message = "Geçerli bir email adresi giriniz")
    private String email;
    
    @NotBlank(message = "Şifre zorunludur")
    @Size(min = 8, message = "Şifre en az 8 karakter olmalıdır")
    private String password;
}

// LoginRequest.java
@Data
public class LoginRequest {
    @NotBlank
    @Email
    private String email;
    
    @NotBlank
    private String password;
}

// AuthResponse.java
@Data
@Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private UserDto user;
}
```

---

## 6. Best Practices (En İyi Uygulamalar)

### ✅ YAPILMASI GEREKENLER

1. **Şifreleri BCrypt ile hashle**
   ```java
   @Bean
   public PasswordEncoder passwordEncoder() {
       return new BCryptPasswordEncoder();
   }
   ```

2. **JWT Secret'ı environment variable olarak sakla**
   ```yaml
   jwt:
     secret: ${JWT_SECRET}  # .env dosyasından al
   ```

3. **Rate Limiting uygula** (Brute force koruması)
   ```java
   // Spring Boot Rate Limiter veya Bucket4j kullan
   ```

4. **Input Validation yap**
   ```java
   @Valid @RequestBody RegisterRequest request
   ```

5. **HTTPS kullan** (Production'da zorunlu)

6. **Sensitive data'yı loglamaktan kaçın**
   ```java
   // YANLIŞ
   log.info("User logged in with password: " + password);
   
   // DOĞRU
   log.info("User logged in: " + email);
   ```

### ❌ YAPILMAMASI GEREKENLER

1. **Şifreleri plain text saklamayın**
2. **JWT Secret'ı kod içinde yazmayın**
3. **CORS'u `*` olarak açmayın** (production'da)
4. **Token'ları URL'de göndermeyın**
5. **Hassas bilgileri JWT payload'ına koymayın**

---

## 🔍 Backend Bağlantısını Test Etme

Frontend'den backend'e bağlantıyı test etmek için:

### 1. Network Tab Kontrolü (Chrome DevTools)

1. F12'ye basın
2. "Network" sekmesine gidin
3. Login yapın
4. İstekleri inceleyin:
   - ✅ Status 200 OK mu?
   - ✅ CORS hatası var mı?
   - ✅ Response'da accessToken var mı?

### 2. Console Log Kontrolü

```javascript
// Login sonrası
console.log("Login response:", response.data);
console.log("Token set:", getAccessToken());
```

### 3. Cookie Kontrolü

1. F12 → Application → Cookies
2. `refreshToken` cookie'si var mı?
3. HttpOnly flag'i aktif mi?

---

## 📊 Güvenlik Kontrol Listesi

| Kontrol | Durum |
|---------|-------|
| Şifreler BCrypt ile hashleniyor | ⬜ |
| JWT Access Token kullanılıyor | ⬜ |
| Refresh Token HttpOnly cookie'de | ⬜ |
| CORS doğru yapılandırılmış | ⬜ |
| HTTPS aktif (production) | ⬜ |
| Rate limiting var | ⬜ |
| Input validation yapılıyor | ⬜ |
| Sensitive data loglanmıyor | ⬜ |
| SQL Injection koruması var | ⬜ |
| XSS koruması var | ⬜ |

---

## 🎯 Sonuç

Bu yapıyı uyguladığınızda:

1. **Şifreler güvenli** - Asla plain text saklanmıyor
2. **Token'lar güvenli** - Access token memory'de, refresh token HttpOnly cookie'de
3. **XSS koruması** - JavaScript token'lara erişemiyor
4. **CSRF koruması** - SameSite cookie'ler kullanılıyor
5. **Otomatik token yenileme** - Kullanıcı deneyimi kesintisiz

Sorularınız olursa çekinmeden sorun! 🚀
