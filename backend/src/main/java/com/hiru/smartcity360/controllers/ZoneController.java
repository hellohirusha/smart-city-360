package com.hiru.smartcity360.controllers;

import com.hiru.smartcity360.services.ZoneService;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/zones")
public class ZoneController {

  private final ZoneService service;

  public ZoneController(ZoneService service) {
    this.service = service;
  }

  @GetMapping
  public Map<String, Object> list() {
    return service.list();
  }

  @PostMapping("/{name}/shutdown")
  public Map<String, Object> shutdown(@PathVariable String name) {
    return service.shutdown(name);
  }

  @PostMapping("/{name}/restore")
  public Map<String, Object> restore(@PathVariable String name) {
    return service.restore(name);
  }
}
