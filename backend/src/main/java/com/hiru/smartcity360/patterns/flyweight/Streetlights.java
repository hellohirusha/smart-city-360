package com.hiru.smartcity360.patterns.flyweight;

import java.util.concurrent.ConcurrentHashMap;

public final class Streetlights {

  private Streetlights() {}

  public record Profile(String model, int watts, String color) {}

  public record Light(
    long id,
    String location,
    String status,
    Profile profile
  ) {}

  public static final class Factory {

    private final ConcurrentHashMap<Profile, Profile> profiles =
      new ConcurrentHashMap<>();

    public Profile get(String model, int watts, String color) {
      var profile = new Profile(model, watts, color);
      return profiles.computeIfAbsent(profile, key -> key);
    }

    public int size() {
      return profiles.size();
    }
  }
}
