package com.hiru.smartcity360;

import static org.junit.jupiter.api.Assertions.*;

import com.hiru.smartcity360.patterns.chain.Escalation;
import com.hiru.smartcity360.patterns.composite.Zones;
import com.hiru.smartcity360.patterns.decorator.Streams;
import com.hiru.smartcity360.patterns.flyweight.Streetlights;
import com.hiru.smartcity360.patterns.interpreter.PolicyLanguage;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.GZIPInputStream;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;

class PatternsTest {

  @Test
  void decoratorLayersAndRejectsInvalidCredential() throws Exception {
    var base = new Streams.MeterStream("meter reading");
    assertThrows(SecurityException.class, () ->
      new Streams.Authentication(base, "bad", "good").read()
    );
    byte[] key = new byte[32];
    var stream = new Streams.Authentication(
      new Streams.Encryption(new Streams.Compression(base), key),
      "good",
      "good"
    );
    byte[] protectedReading = stream.read();
    byte[] nonce = Arrays.copyOfRange(protectedReading, 0, 12);
    var cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(
      Cipher.DECRYPT_MODE,
      new SecretKeySpec(key, "AES"),
      new GCMParameterSpec(128, nonce)
    );
    byte[] compressed = cipher.doFinal(
      Arrays.copyOfRange(protectedReading, 12, protectedReading.length)
    );
    try (var gzip = new GZIPInputStream(new ByteArrayInputStream(compressed))) {
      assertEquals(
        "meter reading",
        new String(gzip.readAllBytes(), StandardCharsets.UTF_8)
      );
    }
    assertFalse(Arrays.equals(protectedReading, stream.read()));
  }

  @Test
  void compositeAppliesAtAnyLevel() {
    var a = new Zones.Building("A", 10);
    var b = new Zones.Building("B", 20);
    var district = new Zones.Group("D").add(a).add(b);
    assertEquals(30, district.usage());
    assertEquals(2, district.shutdown());
    assertEquals(0, district.usage());
    assertEquals(0, district.shutdown());
    assertEquals(1, a.restore());
    assertEquals(1, district.poweredBuildings());
    assertEquals(10, district.usage());
    assertEquals(1, district.restore());
    assertEquals(2, district.poweredBuildings());
    assertEquals(30, district.usage());
    assertEquals(0, district.restore());
  }

  @Test
  void escalationRecordsPath() {
    var result = Escalation.standardChain().handle(Escalation.Severity.HIGH);
    assertEquals("City manager", result.assignedTo());
    assertEquals(
      List.of("Local staff", "Supervisor", "City manager"),
      result.trace()
    );
  }

  @Test
  void flyweightSharesOnlyIdenticalProfiles() {
    var factory = new Streetlights.Factory();
    assertSame(
      factory.get("LED", 120, "warm"),
      factory.get("LED", 120, "warm")
    );
    assertNotSame(
      factory.get("LED", 120, "warm"),
      factory.get("LED", 80, "warm")
    );
    assertEquals(2, factory.size());
  }

  @Test
  void interpreterRejectsInvalidAndEvaluates() {
    var rule = PolicyLanguage.parse("noise > 45 AND hour >= 22");
    assertTrue(rule.interpret(Map.of("noise", 52d, "hour", 23d)));
    assertFalse(rule.interpret(Map.of("noise", 40d, "hour", 23d)));
    assertThrows(IllegalArgumentException.class, () ->
      PolicyLanguage.parse("noise > 45 OR x > 2")
    );
    assertThrows(IllegalArgumentException.class, () ->
      rule.interpret(Map.of("noise", 52d))
    );
  }
}
