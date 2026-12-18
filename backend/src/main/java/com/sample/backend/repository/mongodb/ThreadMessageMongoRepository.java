package com.sample.backend.repository.mongodb;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.ThreadMessageDocument;

@Repository
public interface ThreadMessageMongoRepository extends MongoRepository<ThreadMessageDocument, String> {

    List<ThreadMessageDocument> findByThreadTypeAndReferenceIdOrderByCreatedAtAsc(String threadType, Long referenceId);

    List<ThreadMessageDocument> findByThreadTypeOrderByCreatedAtAsc(String threadType);
}
