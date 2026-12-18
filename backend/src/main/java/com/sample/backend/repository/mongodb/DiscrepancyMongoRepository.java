package com.sample.backend.repository.mongodb;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.DiscrepancyDocument;

@Repository
public interface DiscrepancyMongoRepository extends MongoRepository<DiscrepancyDocument, String> {

    List<DiscrepancyDocument> findAllByOrderByCreatedAtDesc();
}
