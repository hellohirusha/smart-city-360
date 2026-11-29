package com.hiru.smartcity360.security;

import com.hiru.smartcity360.entities.UserAccount;
import com.hiru.smartcity360.repositories.UserAccountRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {

  private final UserAccountRepository accounts;
  private final PasswordEncoder encoder;

  public AccountService(
    UserAccountRepository accounts,
    PasswordEncoder encoder
  ) {
    this.accounts = accounts;
    this.encoder = encoder;
  }

  public record AccountView(
    Long id,
    String username,
    String role,
    boolean enabled
  ) {}

  public List<AccountView> list() {
    return accounts.findAll().stream().map(this::view).toList();
  }

  @Transactional
  public AccountView create(String username, String password, String role) {
    String normalized = username.trim().toLowerCase(Locale.ROOT);
    if (
      !normalized.matches("[a-z0-9._-]{3,64}")
    ) throw new IllegalArgumentException(
      "Username must be 3-64 letters, digits, dots, underscores or hyphens"
    );
    if (
      password.length() < 12 ||
      password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
    ) throw new IllegalArgumentException(
      "Password must be at least 12 characters and at most 72 UTF-8 bytes"
    );
    if (
      !List.of("ADMIN", "OPERATOR").contains(role)
    ) throw new IllegalArgumentException("Invalid role");
    if (
      accounts.existsByUsername(normalized)
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Username already exists"
    );
    try {
      return view(
        accounts.saveAndFlush(
          new UserAccount(normalized, encoder.encode(password), role)
        )
      );
    } catch (DataIntegrityViolationException e) {
      throw new ResponseStatusException(
        HttpStatus.CONFLICT,
        "Username already exists"
      );
    }
  }

  @Transactional
  public void changePassword(
    String username,
    String currentPassword,
    String newPassword
  ) {
    var account = accounts
      .findByUsername(username)
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found")
      );
    if (
      !encoder.matches(currentPassword, account.getPasswordHash())
    ) throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Current password is incorrect"
    );
    if (
      newPassword.length() < 12 ||
      newPassword.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
    ) throw new IllegalArgumentException(
      "Password must be at least 12 characters and at most 72 UTF-8 bytes"
    );
    account.changePassword(encoder.encode(newPassword));
  }

  private AccountView view(UserAccount account) {
    return new AccountView(
      account.getId(),
      account.getUsername(),
      account.getRole(),
      account.isEnabled()
    );
  }
}
