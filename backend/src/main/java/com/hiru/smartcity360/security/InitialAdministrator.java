package com.hiru.smartcity360.security;

import com.hiru.smartcity360.repositories.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class InitialAdministrator implements ApplicationRunner {

  private final UserAccountRepository accounts;
  private final AccountService service;
  private final String username;
  private final String password;

  public InitialAdministrator(
    UserAccountRepository accounts,
    AccountService service,
    @Value("${BOOTSTRAP_ADMIN_USERNAME:}") String username,
    @Value("${BOOTSTRAP_ADMIN_PASSWORD:}") String password
  ) {
    this.accounts = accounts;
    this.service = service;
    this.username = username;
    this.password = password;
  }

  public void run(ApplicationArguments args) {
    if (accounts.count() != 0) return;
    if (username.isBlank() && password.isBlank()) return;
    if (
      username.isBlank() || password.isBlank()
    ) throw new IllegalStateException(
      "Both bootstrap administrator values are required"
    );
    service.create(username, password, "ADMIN");
  }
}
