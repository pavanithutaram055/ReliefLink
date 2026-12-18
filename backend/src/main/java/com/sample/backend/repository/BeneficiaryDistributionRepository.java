
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.BeneficiaryDistribution;

@Repository
public interface BeneficiaryDistributionRepository
        extends JpaRepository<BeneficiaryDistribution, Long> {

}
