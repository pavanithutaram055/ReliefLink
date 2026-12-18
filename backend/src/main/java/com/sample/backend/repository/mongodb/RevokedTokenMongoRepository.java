package com.sample.backend.repository.mongodb;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.RevokedTokenDocument;

@Repository
public interface RevokedTokenMongoRepository extends MongoRepository<RevokedTokenDocument, String> {

    boolean existsByTokenHash(String tokenHash);
}
