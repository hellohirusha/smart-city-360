package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.services.StreamService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/streams")
public class StreamController {

  private final StreamService service;

  public StreamController(StreamService service) {
    this.service = service;
  }

  public record StreamInput(
    @NotBlank @Size(max = 1000) String reading,
    boolean compress,
    boolean encrypt,
    boolean authenticate,
    String credential
  ) {}

  @PostMapping("/transform")
  public Map<String, Object> transform(@Valid @RequestBody StreamInput input) {
    return service.transform(
      input.reading(),
      input.compress(),
      input.encrypt(),
      input.authenticate(),
      input.credential()
    );
  }
}
