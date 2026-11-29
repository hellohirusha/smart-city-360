package com.hiru.smartcity360.services;

import com.hiru.smartcity360.patterns.composite.Zones;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ZoneService {

  private final Zones.Group city;
  private final Map<String, Zones.Zone> zones;

  public ZoneService() {
    var fort = new Zones.Group("Fort");
    var street = new Zones.Group("Main Street");
    var civic = new Zones.Building("Civic Centre", 84.5);
    var library = new Zones.Building("Library", 32.0);
    var market = new Zones.Building("Market", 61.2);
    street.add(civic).add(library);
    fort.add(street);
    var pettah = new Zones.Group("Pettah");
    pettah.add(market);
    city = new Zones.Group("Colombo").add(fort).add(pettah);
    zones = Map.of(
      "Colombo",
      city,
      "Fort",
      fort,
      "Pettah",
      pettah,
      "Main Street",
      street,
      "Civic Centre",
      civic,
      "Library",
      library,
      "Market",
      market
    );
  }

  public synchronized Map<String, Object> list() {
    return view(city);
  }

  private Map<String, Object> view(Zones.Zone zone) {
    var result = new LinkedHashMap<String, Object>();
    result.put("name", zone.name());
    result.put("usage", zone.usage());
    result.put("poweredBuildings", zone.poweredBuildings());
    result.put("buildingCount", zone.buildingCount());
    result.put("type", zone instanceof Zones.Group ? "group" : "building");
    if (zone instanceof Zones.Group group) result.put(
      "children",
      group.children().stream().map(this::view).toList()
    );
    return result;
  }

  public synchronized Map<String, Object> shutdown(String name) {
    var zone = findZone(name);
    return Map.of("affectedBuildings", zone.shutdown(), "zone", name);
  }

  public synchronized Map<String, Object> restore(String name) {
    var zone = findZone(name);
    return Map.of("affectedBuildings", zone.restore(), "zone", name);
  }

  private Zones.Zone findZone(String name) {
    var zone = zones.get(name);
    if (zone == null) throw new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Zone not found"
    );
    return zone;
  }
}
