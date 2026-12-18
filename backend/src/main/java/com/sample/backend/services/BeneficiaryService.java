
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sample.backend.models.Beneficiary;
import com.sample.backend.models.BeneficiaryDistribution;

import com.sample.backend.repository.BeneficiaryRepository;
import com.sample.backend.repository.BeneficiaryDistributionRepository;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final BeneficiaryDistributionRepository distributionRepository;

    public BeneficiaryService(
            BeneficiaryRepository beneficiaryRepository,
            BeneficiaryDistributionRepository distributionRepository) {

        this.beneficiaryRepository = beneficiaryRepository;
        this.distributionRepository = distributionRepository;
    }

    public List<Beneficiary> getAllBeneficiaries() {
        return beneficiaryRepository.findAll();
    }

    public Beneficiary getBeneficiaryById(Long id) {
        return beneficiaryRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Beneficiary not found"));
    }

    public Beneficiary createBeneficiary(Beneficiary beneficiary) {
        return beneficiaryRepository.save(beneficiary);
    }

    public Beneficiary updateBeneficiary(
            Long id, Beneficiary updated) {

        Beneficiary beneficiary = getBeneficiaryById(id);

        beneficiary.setHouseholdName(updated.getHouseholdName());
        beneficiary.setHouseholdSize(updated.getHouseholdSize());
        beneficiary.setVillage(updated.getVillage());
        beneficiary.setContactNumber(updated.getContactNumber());

        return beneficiaryRepository.save(beneficiary);
    }

    public List<BeneficiaryDistribution> getAllDistributions() {
        return distributionRepository.findAll();
    }

    public BeneficiaryDistribution createDistribution(
            BeneficiaryDistribution distribution) {

        distribution.setVerificationStatus("PENDING");

        return distributionRepository.save(distribution);
    }

    public BeneficiaryDistribution verifyDistribution(
            Long id, String status, Long approvedBy) {

        BeneficiaryDistribution distribution =
                distributionRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Beneficiary distribution not found"));

        distribution.setVerificationStatus(status);
        distribution.setApprovedBy(approvedBy);

        return distributionRepository.save(distribution);
    }
}
