package com.hiru.smartcity360.security;

import com.hiru.smartcity360.repositories.UserAccountRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
public class SecurityConfiguration {

  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  UserDetailsService userDetailsService(UserAccountRepository accounts) {
    return username ->
      accounts
        .findByUsername(username.trim().toLowerCase(java.util.Locale.ROOT))
        .map(account ->
          User.withUsername(account.getUsername())
            .password(account.getPasswordHash())
            .roles(account.getRole())
            .disabled(!account.isEnabled())
            .build()
        )
        .orElseThrow(() ->
          new UsernameNotFoundException("Invalid credentials")
        );
  }

  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
      .authorizeHttpRequests(auth ->
        auth
          .requestMatchers("/api/auth/csrf", "/api/auth/login")
          .permitAll()
          .requestMatchers("/api/users/**")
          .hasRole("ADMIN")
          .requestMatchers(
            HttpMethod.POST,
            "/api/zones/*/shutdown",
            "/api/zones/*/restore"
          )
          .hasRole("ADMIN")
          .requestMatchers(HttpMethod.PATCH, "/api/lights/*")
          .hasRole("ADMIN")
          .anyRequest()
          .authenticated()
      )
      .exceptionHandling(errors ->
        errors.authenticationEntryPoint(
          new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
        )
      )
      .formLogin(form ->
        form
          .loginProcessingUrl("/api/auth/login")
          .successHandler((request, response, authentication) ->
            response.setStatus(204)
          )
          .failureHandler((request, response, exception) ->
            response.sendError(401)
          )
      )
      .logout(logout ->
        logout
          .logoutUrl("/api/auth/logout")
          .logoutSuccessHandler((request, response, authentication) ->
            response.setStatus(204)
          )
          .invalidateHttpSession(true)
          .deleteCookies("JSESSIONID")
      );
    return http.build();
  }
}
