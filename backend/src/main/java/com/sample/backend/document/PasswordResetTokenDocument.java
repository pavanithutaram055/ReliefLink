package com.sample.backend.document;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "password_reset_tokens")
@Data
public class PasswordResetTokenDocument {

    @Id
    private String id;

    @Indexed(unique = true)
    private String tokenHash;

    private Long userId;

    private String email;

    private boolean used = false;

    @Indexed(expireAfter = "0s")
    private Instant expiresAt;

    private Instant createdAt = Instant.now();
}
