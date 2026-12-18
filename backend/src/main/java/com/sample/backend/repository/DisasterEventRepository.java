
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.DisasterEvent;

@Repository
public interface DisasterEventRepository
        extends JpaRepository<DisasterEvent, Long> {
}
