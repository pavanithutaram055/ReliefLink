
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.DeliveryProof;

@Repository
public interface DeliveryProofRepository
        extends JpaRepository<DeliveryProof, Long> {
}
