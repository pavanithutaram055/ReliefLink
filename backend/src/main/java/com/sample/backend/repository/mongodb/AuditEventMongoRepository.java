package com.sample.backend.repository.mongodb;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.AuditEventDocument;

@Repository
public interface AuditEventMongoRepository extends MongoRepository<AuditEventDocument, String> {

    List<AuditEventDocument> findAllByOrderByCreatedAtDesc();

    List<AuditEventDocument> findByActorIdOrderByCreatedAtDesc(Long actorId);

    List<AuditEventDocument> findByEntityContainingOrderByCreatedAtDesc(String entity);
}
