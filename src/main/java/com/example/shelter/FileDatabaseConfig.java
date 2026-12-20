package com.example.shelter;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.UUID;

@Configuration(proxyBeanMethods = false)
@Profile("!postgres & !memory")
class FileDatabaseConfig {
    @Bean
    @ConfigurationProperties("spring.datasource.hikari")
    HikariDataSource dataSource(DataSourceProperties properties,
                                @Value("${shelter.data-dir}") Path directory) throws IOException {
        if (directory.getFileSystem().supportedFileAttributeViews().contains("posix")) {
            Files.createDirectories(directory, PosixFilePermissions.asFileAttribute(
                    PosixFilePermissions.fromString("rwx------")));
        } else {
            Files.createDirectories(directory);
        }
        var builder = properties.initializeDataSourceBuilder().type(HikariDataSource.class);
        if (properties.getPassword() == null || properties.getPassword().isBlank()) {
            builder.password(localPassword(directory));
        }
        return builder.build();
    }

    private String localPassword(Path directory) throws IOException {
        Path password = directory.resolve(".h2-password");
        if (Files.notExists(password)) {
            if (Files.exists(directory.resolve("shelter.mv.db"))) {
                throw new IOException("Restore .h2-password or set H2_PASSWORD for the existing database");
            }
            // Temporary files get owner-only permissions on POSIX systems.
            Path temp = Files.createTempFile(directory, ".h2-password-", ".tmp");
            Files.writeString(temp, UUID.randomUUID().toString());
            Files.move(temp, password);
        }
        String value = Files.readString(password).strip();
        if (value.isBlank()) throw new IOException("Empty H2 password file");
        return value;
    }
}
