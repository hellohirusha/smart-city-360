package com.hiru.smartcity360.services;

import com.hiru.smartcity360.entities.Complaint;
import com.hiru.smartcity360.patterns.chain.Escalation;
import com.hiru.smartcity360.repositories.ComplaintRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ComplaintService {

  private final ComplaintRepository complaints;

  public ComplaintService(ComplaintRepository complaints) {
    this.complaints = complaints;
  }

  public List<Complaint> list() {
    return complaints.findTop100ByOrderByCreatedAtDesc();
  }

  public Complaint submit(
    String title,
    String location,
    Escalation.Severity severity
  ) {
    var result = Escalation.standardChain().handle(severity);
    return complaints.save(
      new Complaint(
        title.trim(),
        location.trim(),
        severity.name(),
        result.assignedTo(),
        String.join(" → ", result.trace())
      )
    );
  }

  public Complaint resolve(Long id) {
    var item = complaints
      .findById(id)
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found")
      );
    item.resolve();
    return complaints.save(item);
  }
}
