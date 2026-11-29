package com.hiru.smartcity360.dto;

import java.time.Instant;

public record ComplaintResponse(
  Long id,
  String title,
  String location,
  String severity,
  String assignedTo,
  String status,
  String trace,
  Instant createdAt
) {}
