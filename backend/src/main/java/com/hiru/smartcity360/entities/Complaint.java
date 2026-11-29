package com.hiru.smartcity360.entities;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Complaint {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 100)
  private String location;

  @Column(nullable = false, length = 16)
  private String severity;

  @Column(nullable = false, length = 40)
  private String assignedTo;

  @Column(nullable = false, length = 30)
  private String status;

  @Column(nullable = false, length = 200)
  private String trace;

  @Column(nullable = false)
  private Instant createdAt;

  public Complaint(
    String title,
    String location,
    String severity,
    String assignedTo,
    String trace
  ) {
    this.title = title;
    this.location = location;
    this.severity = severity;
    this.assignedTo = assignedTo;
    this.trace = trace;
    this.status = "OPEN";
    this.createdAt = Instant.now();
  }

  public void resolve() {
    status = "RESOLVED";
  }
}
