package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.BeneficiaryDistribution;

@Repository
public interface BeneficiaryDistributionRepository extends JpaRepository<BeneficiaryDistribution, Long> {

    List<BeneficiaryDistribution> findByBeneficiaryId(Long beneficiaryId);

    List<BeneficiaryDistribution> findByDispatchTaskId(Long dispatchTaskId);
}
