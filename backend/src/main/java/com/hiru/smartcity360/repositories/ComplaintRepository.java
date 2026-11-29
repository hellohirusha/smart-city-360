package com.hiru.smartcity360.repositories;

import com.hiru.smartcity360.entities.Complaint;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
  List<Complaint> findTop100ByOrderByCreatedAtDesc();
}
