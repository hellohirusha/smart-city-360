package com.hiru.smartcity360.patterns.decorator;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.*;
import java.util.zip.GZIPOutputStream;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

public final class Streams {

  private Streams() {}

  public interface DataStream {
    byte[] read();
  }

  public record MeterStream(String reading) implements DataStream {
    public byte[] read() {
      return reading.getBytes(StandardCharsets.UTF_8);
    }
  }

  public abstract static class StreamDecorator implements DataStream {

    protected final DataStream inner;

    protected StreamDecorator(DataStream inner) {
      this.inner = Objects.requireNonNull(inner);
    }
  }

  public static final class Compression extends StreamDecorator {

    public Compression(DataStream inner) {
      super(inner);
    }

    public byte[] read() {
      try {
        var out = new ByteArrayOutputStream();
        try (var gzip = new GZIPOutputStream(out)) {
          gzip.write(inner.read());
        }
        return out.toByteArray();
      } catch (IOException e) {
        throw new IllegalStateException("Compression failed", e);
      }
    }
  }

  public static final class Encryption extends StreamDecorator {

    private final byte[] key;

    public Encryption(DataStream inner, byte[] key) {
      super(inner);
      this.key = key.clone();
    }

    public byte[] read() {
      try {
        byte[] nonce = new byte[12];
        new SecureRandom().nextBytes(nonce);
        var cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(
          Cipher.ENCRYPT_MODE,
          new SecretKeySpec(key, "AES"),
          new GCMParameterSpec(128, nonce)
        );
        byte[] encrypted = cipher.doFinal(inner.read());
        var out = new ByteArrayOutputStream();
        out.writeBytes(nonce);
        out.writeBytes(encrypted);
        return out.toByteArray();
      } catch (GeneralSecurityException e) {
        throw new IllegalStateException("Encryption failed", e);
      }
    }
  }

  public static final class Authentication extends StreamDecorator {

    private final byte[] supplied, expected;

    public Authentication(DataStream inner, String supplied, String expected) {
      super(inner);
      this.supplied = supplied.getBytes(StandardCharsets.UTF_8);
      this.expected = expected.getBytes(StandardCharsets.UTF_8);
    }

    public byte[] read() {
      if (!MessageDigest.isEqual(supplied, expected)) {
        throw new SecurityException("Invalid credential");
      }
      return inner.read();
    }
  }
}
