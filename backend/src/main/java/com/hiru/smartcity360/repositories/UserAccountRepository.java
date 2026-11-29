package com.hiru.smartcity360.repositories;

import com.hiru.smartcity360.entities.UserAccount;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository
  extends JpaRepository<UserAccount, Long>
{
  Optional<UserAccount> findByUsername(String username);
  boolean existsByUsername(String username);
}
