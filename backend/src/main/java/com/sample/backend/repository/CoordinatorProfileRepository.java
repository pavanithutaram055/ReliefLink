
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.CoordinatorProfile;

@Repository
public interface CoordinatorProfileRepository
        extends JpaRepository<CoordinatorProfile, Long> {
}
