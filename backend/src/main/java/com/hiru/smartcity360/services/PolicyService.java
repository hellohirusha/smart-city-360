package com.hiru.smartcity360.services;

import com.hiru.smartcity360.entities.Policy;
import com.hiru.smartcity360.patterns.interpreter.PolicyLanguage;
import com.hiru.smartcity360.repositories.PolicyRepository;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PolicyService {

  private final PolicyRepository policies;

  public PolicyService(PolicyRepository policies) {
    this.policies = policies;
  }

  public List<Policy> list() {
    return policies.findAll();
  }

  public Policy create(String name, String expression) {
    PolicyLanguage.parse(expression);
    return policies.save(new Policy(name.trim(), expression.trim()));
  }

  public Map<String, Object> evaluate(Long id, Map<String, Double> values) {
    var policy = policies
      .findById(id)
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Policy not found")
      );
    return Map.of(
      "matched",
      PolicyLanguage.parse(policy.getExpression()).interpret(values),
      "expression",
      policy.getExpression()
    );
  }
}
