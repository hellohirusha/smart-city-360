package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.security.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

  private final AccountService service;

  public UserController(AccountService service) {
    this.service = service;
  }

  public record CreateUser(
    @NotBlank @Size(min = 3, max = 64) String username,
    @NotBlank @Size(min = 12, max = 72) String password,
    @NotBlank String role
  ) {}

  @GetMapping
  public List<AccountService.AccountView> list() {
    return service.list();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public AccountService.AccountView create(
    @Valid @RequestBody CreateUser input
  ) {
    return service.create(input.username(), input.password(), input.role());
  }
}
