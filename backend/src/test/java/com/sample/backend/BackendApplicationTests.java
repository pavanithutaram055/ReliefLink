package com.sample.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.bson.Document;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.sample.backend.repository.AidNeedRepository;
import com.sample.backend.repository.AllocationRepository;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.UserRepository;

@SpringBootTest
class BackendApplicationTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PartnerOrganizationRepository partnerOrganizationRepository;

    @Autowired
    private AidNeedRepository aidNeedRepository;

    @Autowired
    private AllocationRepository allocationRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    @Test
    void contextLoadsAndValidatesDatabases() {
        // MySQL validation: Hibernate ddl-auto=validate already passed if context loaded
        assertTrue(userRepository.count() >= 4, "Existing MySQL users must be preserved");
        assertTrue(partnerOrganizationRepository.count() >= 1, "Existing partner organizations must be preserved");
        assertTrue(aidNeedRepository.count() >= 1, "Existing aid needs must be preserved");
        assertTrue(allocationRepository.count() >= 1, "Existing allocations must be preserved");

        // MongoDB Atlas connectivity validation
        Document ping = mongoTemplate.executeCommand("{ ping: 1 }");
        assertEquals(1.0, ((Number) ping.get("ok")).doubleValue(), "MongoDB ping must return ok=1");
    }
}
