
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.AidNeed;

@Repository
public interface AidNeedRepository
        extends JpaRepository<AidNeed, Long> {
}
