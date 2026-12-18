package com.sample.backend.repository.mongodb;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.document.ReportAnalysisDocument;

@Repository
public interface ReportAnalysisMongoRepository extends MongoRepository<ReportAnalysisDocument, String> {

    Optional<ReportAnalysisDocument> findByReportId(Long reportId);
}
