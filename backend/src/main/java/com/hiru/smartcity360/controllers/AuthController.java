package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.security.AccountService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AccountService accounts;

  public AuthController(AccountService accounts) {
    this.accounts = accounts;
  }

  public record PasswordChange(
    @NotBlank String currentPassword,
    @NotBlank @Size(min = 12, max = 72) String newPassword
  ) {}

  @PostMapping("/password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void password(
    Authentication auth,
    @Valid @RequestBody PasswordChange input,
    HttpServletRequest request
  ) {
    accounts.changePassword(
      auth.getName(),
      input.currentPassword(),
      input.newPassword()
    );
    request.getSession().invalidate();
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken token) {
    return Map.of(
      "token",
      token.getToken(),
      "headerName",
      token.getHeaderName()
    );
  }

  @GetMapping("/me")
  public Map<String, Object> me(Authentication auth) {
    return Map.of(
      "username",
      auth.getName(),
      "roles",
      auth
        .getAuthorities()
        .stream()
        .map(a -> a.getAuthority().replaceFirst("^ROLE_", ""))
        .toList()
    );
  }
}
