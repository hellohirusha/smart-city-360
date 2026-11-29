package com.hiru.smartcity360.controllers;

import java.util.Map;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class ApiExceptionHandler {

  @ExceptionHandler(IllegalArgumentException.class)
  public ResponseEntity<Map<String, String>> badInput(
    IllegalArgumentException e
  ) {
    return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
  }

  @ExceptionHandler(SecurityException.class)
  public ResponseEntity<Map<String, String>> denied(SecurityException e) {
    return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
  }
}
