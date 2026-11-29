package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.dto.PolicyResponse;
import com.hiru.smartcity360.mappers.CityMapper;
import com.hiru.smartcity360.services.PolicyService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

  private final PolicyService service;
  private final CityMapper mapper;

  public PolicyController(PolicyService service, CityMapper mapper) {
    this.service = service;
    this.mapper = mapper;
  }

  public record PolicyInput(
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Size(max = 500) String expression
  ) {}

  public record Evaluation(@NotNull Map<String, Double> values) {}

  @GetMapping
  public List<PolicyResponse> list() {
    return service.list().stream().map(mapper::toResponse).toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public PolicyResponse create(@Valid @RequestBody PolicyInput input) {
    return mapper.toResponse(service.create(input.name(), input.expression()));
  }

  @PostMapping("/{id}/evaluate")
  public Map<String, Object> evaluate(
    @PathVariable Long id,
    @Valid @RequestBody Evaluation input
  ) {
    return service.evaluate(id, input.values());
  }
}
