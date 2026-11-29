package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.patterns.flyweight.Streetlights;
import com.hiru.smartcity360.services.StreetlightService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/lights")
public class StreetlightController {

  public record StatusRequest(@NotNull StreetlightService.Command status) {}

  private final StreetlightService service;

  public StreetlightController(StreetlightService service) {
    this.service = service;
  }

  @GetMapping
  public Map<String, Object> list() {
    return service.list();
  }

  @PatchMapping("/{id}")
  public Streetlights.Light setStatus(
    @PathVariable long id,
    @Valid @RequestBody StatusRequest request
  ) {
    return service.setStatus(id, request.status());
  }
}
