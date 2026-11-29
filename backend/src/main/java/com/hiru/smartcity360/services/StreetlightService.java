package com.hiru.smartcity360.services;

import com.hiru.smartcity360.patterns.flyweight.Streetlights;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StreetlightService {

  public enum Command {
    ON,
    OFF,
    DIMMED,
  }

  private final Streetlights.Factory factory = new Streetlights.Factory();
  private final List<Streetlights.Light> lights;

  public StreetlightService() {
    var profile = factory.get("LED-S120", 120, "Warm white");
    var list = new ArrayList<Streetlights.Light>();
    for (int i = 1; i <= 48; i++) list.add(
      new Streetlights.Light(
        i,
        "Galle Road " + i,
        i % 19 == 0 ? "FAULT" : i % 11 == 0 ? "DIMMED" : "ON",
        profile
      )
    );
    lights = list;
  }

  public synchronized Map<String, Object> list() {
    return Map.of(
      "items",
      List.copyOf(lights),
      "sharedProfiles",
      factory.size()
    );
  }

  public synchronized Streetlights.Light setStatus(long id, Command command) {
    for (int i = 0; i < lights.size(); i++) {
      var light = lights.get(i);
      if (light.id() == id) {
        if (light.status().equals("FAULT")) throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "A faulty light cannot be controlled."
        );
        var updated = new Streetlights.Light(
          light.id(),
          light.location(),
          command.name(),
          light.profile()
        );
        lights.set(i, updated);
        return updated;
      }
    }
    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Light not found");
  }
}
