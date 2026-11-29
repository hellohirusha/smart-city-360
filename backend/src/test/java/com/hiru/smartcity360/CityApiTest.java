package com.hiru.smartcity360;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
  properties = {
    "spring.datasource.url=jdbc:h2:mem:city;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.datasource.driver-class-name=org.h2.Driver",
  }
)
@AutoConfigureMockMvc
@WithMockUser(roles = "ADMIN")
class CityApiTest {

  @Autowired
  MockMvc mvc;

  @Test
  void residentComplaintIsEscalatedAndStored() throws Exception {
    mvc
      .perform(
        post("/api/complaints")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"title\":\"Power outage\",\"location\":\"Fort\",\"severity\":\"HIGH\"}"
          )
      )
      .andExpect(status().isCreated())
      .andExpect(jsonPath("$.assignedTo").value("City manager"))
      .andExpect(
        jsonPath("$.trace").value("Local staff → Supervisor → City manager")
      );
    mvc
      .perform(get("/api/complaints"))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$[0].title").value("Power outage"));
  }

  @Test
  void policiesCanBeCreatedAndEvaluated() throws Exception {
    var response = mvc
      .perform(
        post("/api/policies")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"name\":\"Noise\",\"expression\":\"noise > 45 AND hour >= 22\"}"
          )
      )
      .andExpect(status().isCreated())
      .andReturn()
      .getResponse()
      .getContentAsString();
    long id = new com.fasterxml.jackson.databind.ObjectMapper()
      .readTree(response)
      .get("id")
      .asLong();
    mvc
      .perform(
        post("/api/policies/" + id + "/evaluate")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"values\":{\"noise\":52,\"hour\":23}}")
      )
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.matched").value(true));
    mvc
      .perform(
        post("/api/policies")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"name\":\"Bad\",\"expression\":\"noise OR 1\"}")
      )
      .andExpect(status().isBadRequest());
  }

  @Test
  void zoneShutdownAffectsOnlySelectedBuilding() throws Exception {
    mvc.perform(post("/api/zones/Colombo/restore").with(csrf()));
    mvc
      .perform(post("/api/zones/Library/shutdown").with(csrf()))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.affectedBuildings").value(1));
    mvc
      .perform(get("/api/zones"))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.usage").value(145.7));
    mvc
      .perform(post("/api/zones/Fort/restore").with(csrf()))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.affectedBuildings").value(1));
    mvc
      .perform(post("/api/zones/Fort/restore").with(csrf()))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.affectedBuildings").value(0));
    mvc
      .perform(get("/api/zones"))
      .andExpect(jsonPath("$.usage").value(177.7))
      .andExpect(jsonPath("$.poweredBuildings").value(3));
    mvc
      .perform(post("/api/zones/Unknown/restore").with(csrf()))
      .andExpect(status().isNotFound());
  }

  @Test
  void zoneCommandsUpdateTheWholeHierarchyAndAreIdempotent() throws Exception {
    mvc.perform(post("/api/zones/Colombo/restore").with(csrf()));
    try {
      mvc
        .perform(post("/api/zones/Colombo/shutdown").with(csrf()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.affectedBuildings").value(3));
      mvc
        .perform(post("/api/zones/Colombo/shutdown").with(csrf()))
        .andExpect(jsonPath("$.affectedBuildings").value(0));
      mvc
        .perform(post("/api/zones/Market/restore").with(csrf()))
        .andExpect(jsonPath("$.affectedBuildings").value(1));
      mvc
        .perform(get("/api/zones"))
        .andExpect(jsonPath("$.usage").value(61.2))
        .andExpect(jsonPath("$.poweredBuildings").value(1))
        .andExpect(jsonPath("$.children[0].poweredBuildings").value(0))
        .andExpect(jsonPath("$.children[1].poweredBuildings").value(1));
      mvc
        .perform(post("/api/zones/Fort/restore").with(csrf()))
        .andExpect(jsonPath("$.affectedBuildings").value(2));
      mvc
        .perform(get("/api/zones"))
        .andExpect(jsonPath("$.usage").value(177.7))
        .andExpect(jsonPath("$.poweredBuildings").value(3));
    } finally {
      mvc.perform(post("/api/zones/Colombo/restore").with(csrf()));
    }
  }

  @Test
  void streetlightsCanBeControlledWithoutChangingSharedProfiles()
    throws Exception {
    mvc
      .perform(
        patch("/api/lights/1")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"OFF\"}")
      )
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.status").value("OFF"));
    mvc
      .perform(get("/api/lights"))
      .andExpect(jsonPath("$.items[0].status").value("OFF"))
      .andExpect(jsonPath("$.sharedProfiles").value(1));
    mvc
      .perform(
        patch("/api/lights/1")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"DIMMED\"}")
      )
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.status").value("DIMMED"));
    mvc
      .perform(
        patch("/api/lights/1")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"ON\"}")
      )
      .andExpect(status().isOk());
    mvc
      .perform(
        patch("/api/lights/19")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"ON\"}")
      )
      .andExpect(status().isConflict());
    mvc
      .perform(
        patch("/api/lights/999")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"ON\"}")
      )
      .andExpect(status().isNotFound());
    mvc
      .perform(
        patch("/api/lights/1")
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"FAULT\"}")
      )
      .andExpect(status().isBadRequest());
  }
}
