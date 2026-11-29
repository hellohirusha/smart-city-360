package com.hiru.smartcity360.patterns.interpreter;

import java.util.*;
import java.util.regex.Pattern;

public final class PolicyLanguage {

  private PolicyLanguage() {}

  public interface Expression {
    boolean interpret(Map<String, Double> context);
  }

  public record Comparison(
    String field,
    String operator,
    double value
  ) implements Expression {
    public boolean interpret(Map<String, Double> context) {
      Double actual = context.get(field);
      if (
        actual == null || !Double.isFinite(actual)
      ) throw new IllegalArgumentException(
        "Missing or invalid value: " + field
      );
      return switch (operator) {
        case ">" -> actual > value;
        case ">=" -> actual >= value;
        case "<" -> actual < value;
        case "<=" -> actual <= value;
        case "==" -> Double.compare(actual, value) == 0;
        default -> throw new IllegalStateException("Unknown operator");
      };
    }
  }

  public record And(List<Expression> terms) implements Expression {
    public And {
      terms = List.copyOf(terms);
    }

    public boolean interpret(Map<String, Double> context) {
      return terms.stream().allMatch(x -> x.interpret(context));
    }
  }

  private static final Pattern TERM = Pattern.compile(
    "\\s*([a-zA-Z][a-zA-Z0-9_]*)\\s*(>=|<=|==|>|<)\\s*(-?\\d+(?:\\.\\d+)?)\\s*"
  );

  public static Expression parse(String source) {
    if (
      source == null || source.length() > 500 || source.isBlank()
    ) throw new IllegalArgumentException(
      "Rule must contain 1 to 500 characters"
    );
    String[] parts = source.split("(?i)\\s+AND\\s+", -1);
    if (parts.length > 20) throw new IllegalArgumentException(
      "At most 20 comparisons are allowed"
    );
    List<Expression> expressions = new ArrayList<>();
    for (String part : parts) {
      var m = TERM.matcher(part);
      if (!m.matches()) throw new IllegalArgumentException(
        "Invalid comparison: " + part
      );
      double value = Double.parseDouble(m.group(3));
      if (!Double.isFinite(value)) throw new IllegalArgumentException(
        "Number must be finite"
      );
      expressions.add(new Comparison(m.group(1), m.group(2), value));
    }
    return expressions.size() == 1 ? expressions.get(0) : new And(expressions);
  }
}
