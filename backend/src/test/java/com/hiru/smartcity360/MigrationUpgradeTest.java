package com.hiru.smartcity360;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.file.Files;
import java.nio.file.Path;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class MigrationUpgradeTest {

  @TempDir
  Path oldMigrations;

  @Test
  void renamedMigrationsRequireRepairAndPreserveExistingData()
    throws Exception {
    Files.copy(
      Path.of("src/main/resources/db/migration/V001__create_city_schema.sql"),
      oldMigrations.resolve("V1__initial_schema.sql")
    );
    Files.copy(
      Path.of(
        "src/main/resources/db/migration/V002__ensure_initial_policies.sql"
      ),
      oldMigrations.resolve("V2__seed.sql")
    );
    String url =
      "jdbc:h2:mem:migrationupgrade;MODE=PostgreSQL;DB_CLOSE_DELAY=-1";
    var old = Flyway.configure()
      .dataSource(url, "sa", "")
      .locations("filesystem:" + oldMigrations.toAbsolutePath())
      .load();
    old.migrate();
    try (
      var connection = java.sql.DriverManager.getConnection(url, "sa", "");
      var statement = connection.createStatement()
    ) {
      statement.executeUpdate(
        "INSERT INTO policy (name,expression) VALUES ('existing policy','noise > 20')"
      );
    }
    var current = Flyway.configure()
      .dataSource(url, "sa", "")
      .locations("classpath:db/migration")
      .load();
    assertFalse(current.validateWithResult().validationSuccessful);
    current.repair();
    current.migrate();
    try (
      var connection = java.sql.DriverManager.getConnection(url, "sa", "");
      var statement = connection.createStatement();
      var result = statement.executeQuery(
        "SELECT COUNT(*) FROM policy WHERE name = 'existing policy'"
      )
    ) {
      assertTrue(result.next());
      assertEquals(1, result.getInt(1));
    }
    assertTrue(current.validateWithResult().validationSuccessful);
  }
}
