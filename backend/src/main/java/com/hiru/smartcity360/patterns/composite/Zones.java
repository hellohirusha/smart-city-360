package com.hiru.smartcity360.patterns.composite;

import java.util.*;

public final class Zones {

  private Zones() {}

  public interface Zone {
    String name();

    double usage();

    int shutdown();

    int restore();

    int poweredBuildings();

    int buildingCount();
  }

  public static final class Building implements Zone {

    private final String name;
    private final double consumption;
    private boolean powered = true;

    public Building(String name, double consumption) {
      this.name = name;
      this.consumption = consumption;
    }

    public String name() {
      return name;
    }

    public double usage() {
      return powered ? consumption : 0;
    }

    public int shutdown() {
      if (!powered) return 0;
      powered = false;
      return 1;
    }

    public int restore() {
      if (powered) return 0;
      powered = true;
      return 1;
    }

    public int poweredBuildings() {
      return powered ? 1 : 0;
    }

    public int buildingCount() {
      return 1;
    }
  }

  public static final class Group implements Zone {

    private final String name;
    private final List<Zone> children = new ArrayList<>();

    public Group(String name) {
      this.name = name;
    }

    public Group add(Zone child) {
      children.add(Objects.requireNonNull(child));
      return this;
    }

    public String name() {
      return name;
    }

    public double usage() {
      return children.stream().mapToDouble(Zone::usage).sum();
    }

    public int shutdown() {
      return children.stream().mapToInt(Zone::shutdown).sum();
    }

    public int restore() {
      return children.stream().mapToInt(Zone::restore).sum();
    }

    public int poweredBuildings() {
      return children.stream().mapToInt(Zone::poweredBuildings).sum();
    }

    public int buildingCount() {
      return children.stream().mapToInt(Zone::buildingCount).sum();
    }

    public List<Zone> children() {
      return List.copyOf(children);
    }
  }
}
