package com.hiru.smartcity360.services;

import com.hiru.smartcity360.patterns.decorator.Streams;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class StreamService {

  public Map<String, Object> transform(
    String reading,
    boolean compress,
    boolean encrypt,
    boolean authenticate,
    String credential
  ) {
    Streams.DataStream stream = new Streams.MeterStream(reading);
    var layers = new ArrayList<String>();
    byte[] key = new byte[32];
    new SecureRandom().nextBytes(key);
    if (compress) {
      stream = new Streams.Compression(stream);
      layers.add("Compression");
    }
    if (encrypt) {
      stream = new Streams.Encryption(stream, key);
      layers.add("AES-GCM encryption");
    }
    if (authenticate) {
      stream = new Streams.Authentication(
        stream,
        Objects.toString(credential, ""),
        "demo-meter"
      );
      layers.add("Authentication gate");
    }
    byte[] output = stream.read();
    return Map.of(
      "layers",
      layers,
      "inputBytes",
      reading.getBytes(StandardCharsets.UTF_8).length,
      "outputBytes",
      output.length,
      "outputBase64",
      Base64.getEncoder().encodeToString(output)
    );
  }
}
