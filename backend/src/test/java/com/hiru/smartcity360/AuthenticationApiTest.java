package com.hiru.smartcity360;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hiru.smartcity360.entities.UserAccount;
import com.hiru.smartcity360.repositories.UserAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
  properties = {
    "spring.datasource.url=jdbc:h2:mem:security;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.datasource.driver-class-name=org.h2.Driver",
  }
)
@AutoConfigureMockMvc
class AuthenticationApiTest {

  @Autowired
  MockMvc mvc;

  @Autowired
  UserAccountRepository accounts;

  @Autowired
  PasswordEncoder encoder;

  @Autowired
  ObjectMapper json;

  @BeforeEach
  void setup() {
    if (!accounts.existsByUsername("operator")) accounts.save(
      new UserAccount(
        "operator",
        encoder.encode("operator-password"),
        "OPERATOR"
      )
    );
  }

  @Test
  void protectsEndpointsAndEnforcesRoles() throws Exception {
    mvc.perform(get("/api/complaints")).andExpect(status().isUnauthorized());
    mvc
      .perform(get("/api/users").with(user("operator").roles("OPERATOR")))
      .andExpect(status().isForbidden());
    mvc
      .perform(
        post("/api/zones/Fort/restore")
          .with(user("operator").roles("OPERATOR"))
          .with(csrf())
      )
      .andExpect(status().isForbidden());
    mvc
      .perform(
        patch("/api/lights/1")
          .with(user("operator").roles("OPERATOR"))
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"status\":\"OFF\"}")
      )
      .andExpect(status().isForbidden());
    mvc
      .perform(
        post("/api/zones/Fort/shutdown")
          .with(user("operator").roles("OPERATOR"))
          .with(csrf())
      )
      .andExpect(status().isForbidden());
    mvc
      .perform(
        post("/api/complaints")
          .with(user("operator").roles("OPERATOR"))
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"title\":\"Issue\",\"location\":\"Fort\",\"severity\":\"LOW\"}"
          )
      )
      .andExpect(status().isForbidden());
    mvc
      .perform(
        post("/api/users")
          .with(user("admin").roles("ADMIN"))
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"username\":\"newoperator\",\"password\":\"a-strong-password\",\"role\":\"OPERATOR\"}"
          )
      )
      .andExpect(status().isCreated())
      .andExpect(jsonPath("$.username").value("newoperator"))
      .andExpect(jsonPath("$.passwordHash").doesNotExist());
  }

  @Test
  void loginAndLogoutUseSessionAndCsrf() throws Exception {
    var csrfResult = mvc
      .perform(get("/api/auth/csrf"))
      .andExpect(status().isOk())
      .andReturn();
    var original = (MockHttpSession) csrfResult.getRequest().getSession(false);
    var token = json.readTree(csrfResult.getResponse().getContentAsString());
    var login = mvc
      .perform(
        post("/api/auth/login")
          .session(original)
          .header(token.get("headerName").asText(), token.get("token").asText())
          .param("username", "operator")
          .param("password", "operator-password")
      )
      .andExpect(status().isNoContent())
      .andReturn();
    var session = (MockHttpSession) login.getRequest().getSession(false);
    mvc
      .perform(get("/api/auth/me").session(session))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.username").value("operator"))
      .andExpect(jsonPath("$.roles[0]").value("OPERATOR"));
    mvc
      .perform(get("/api/complaints").session(session))
      .andExpect(status().isOk());
    mvc
      .perform(post("/api/auth/logout").session(session).with(csrf()))
      .andExpect(status().isNoContent());
    mvc.perform(get("/api/complaints")).andExpect(status().isUnauthorized());
  }

  @Test
  void invalidCredentialsAreRejected() throws Exception {
    mvc
      .perform(
        post("/api/auth/login")
          .with(csrf())
          .param("username", "operator")
          .param("password", "wrong-password")
      )
      .andExpect(status().isUnauthorized());
  }

  @Test
  void passwordChangeVerifiesTheCurrentPassword() throws Exception {
    accounts.save(
      new UserAccount(
        "passworduser",
        encoder.encode("original-password"),
        "OPERATOR"
      )
    );
    mvc
      .perform(
        post("/api/auth/password")
          .with(user("passworduser").roles("OPERATOR"))
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"currentPassword\":\"incorrect\",\"newPassword\":\"replacement-password\"}"
          )
      )
      .andExpect(status().isBadRequest());
    mvc
      .perform(
        post("/api/auth/password")
          .with(user("passworduser").roles("OPERATOR"))
          .with(csrf())
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"currentPassword\":\"original-password\",\"newPassword\":\"replacement-password\"}"
          )
      )
      .andExpect(status().isNoContent());
    org.junit.jupiter.api.Assertions.assertTrue(
      encoder.matches(
        "replacement-password",
        accounts.findByUsername("passworduser").orElseThrow().getPasswordHash()
      )
    );
  }
}
