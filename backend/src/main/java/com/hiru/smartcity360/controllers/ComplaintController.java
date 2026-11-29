package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.dto.ComplaintResponse;
import com.hiru.smartcity360.mappers.CityMapper;
import com.hiru.smartcity360.patterns.chain.Escalation;
import com.hiru.smartcity360.services.ComplaintService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

  private final ComplaintService service;
  private final CityMapper mapper;

  public ComplaintController(ComplaintService service, CityMapper mapper) {
    this.service = service;
    this.mapper = mapper;
  }

  public record ComplaintInput(
    @NotBlank @Size(max = 160) String title,
    @NotBlank @Size(max = 100) String location,
    @NotNull Escalation.Severity severity
  ) {}

  @GetMapping
  public List<ComplaintResponse> list() {
    return service.list().stream().map(mapper::toResponse).toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ComplaintResponse submit(@Valid @RequestBody ComplaintInput input) {
    return mapper.toResponse(
      service.submit(input.title(), input.location(), input.severity())
    );
  }

  @PatchMapping("/{id}/resolve")
  public ComplaintResponse resolve(@PathVariable Long id) {
    return mapper.toResponse(service.resolve(id));
  }
}
