package com.sample.backend.repository.mongodb;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.NotificationDocument;

@Repository
public interface NotificationMongoRepository extends MongoRepository<NotificationDocument, String> {

    List<NotificationDocument> findAllByOrderByCreatedAtDesc();

    List<NotificationDocument> findByTargetRolesInOrderByCreatedAtDesc(List<String> roles);
}
