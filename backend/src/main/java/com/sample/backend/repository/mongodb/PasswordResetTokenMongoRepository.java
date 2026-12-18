package com.sample.backend.repository.mongodb;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.PasswordResetTokenDocument;

@Repository
public interface PasswordResetTokenMongoRepository extends MongoRepository<PasswordResetTokenDocument, String> {

    Optional<PasswordResetTokenDocument> findByTokenHash(String tokenHash);
}
