
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.PartnerOrganization;

@Repository
public interface PartnerOrganizationRepository
        extends JpaRepository<PartnerOrganization, Long> {
}
