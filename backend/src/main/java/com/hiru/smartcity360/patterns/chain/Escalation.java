package com.hiru.smartcity360.patterns.chain;

import java.util.*;

public final class Escalation {

  private Escalation() {}

  public enum Severity {
    LOW,
    MEDIUM,
    HIGH,
  }

  public record Result(String assignedTo, List<String> trace) {}

  public static final class Handler {

    private final String name;
    private final Severity handles;
    private Handler next;

    public Handler(String name, Severity handles) {
      this.name = name;
      this.handles = handles;
    }

    public Handler then(Handler successor) {
      this.next = successor;
      return successor;
    }

    public Result handle(Severity severity) {
      return handle(severity, new ArrayList<>());
    }

    private Result handle(Severity severity, List<String> trace) {
      trace.add(name);
      if (handles == severity) return new Result(name, List.copyOf(trace));
      if (next == null) throw new IllegalStateException(
        "No handler for " + severity
      );
      return next.handle(severity, trace);
    }
  }

  public static Handler standardChain() {
    var local = new Handler("Local staff", Severity.LOW);
    var supervisor = new Handler("Supervisor", Severity.MEDIUM);
    local.then(supervisor).then(new Handler("City manager", Severity.HIGH));
    return local;
  }
}
