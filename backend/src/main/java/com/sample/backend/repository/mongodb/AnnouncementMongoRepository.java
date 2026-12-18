package com.sample.backend.repository.mongodb;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.AnnouncementDocument;

@Repository
public interface AnnouncementMongoRepository extends MongoRepository<AnnouncementDocument, String> {

    List<AnnouncementDocument> findAllByOrderByCreatedAtDesc();
}
