package com.sample.backend.controllers;

import com.sample.backend.models.Beneficiary;
import com.sample.backend.repository.BeneficiaryRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beneficiaries")
public class BeneficiaryController {

    private final BeneficiaryRepository beneficiaryRepository;

    public BeneficiaryController(
            BeneficiaryRepository beneficiaryRepository) {
        this.beneficiaryRepository = beneficiaryRepository;
    }

    @GetMapping
    public List<Beneficiary> getAllBeneficiaries() {
        return beneficiaryRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Beneficiary> getBeneficiary(
            @PathVariable Long id) {

        return beneficiaryRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Beneficiary createBeneficiary(
            @RequestBody Beneficiary beneficiary) {
        return beneficiaryRepository.save(beneficiary);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Beneficiary> updateBeneficiary(
            @PathVariable Long id,
            @RequestBody Beneficiary updated) {

        return beneficiaryRepository.findById(id).map(beneficiary -> {
            beneficiary.setHouseholdName(updated.getHouseholdName());
            beneficiary.setHouseholdSize(updated.getHouseholdSize());
            beneficiary.setVillage(updated.getVillage());
            beneficiary.setContactNumber(updated.getContactNumber());

            return ResponseEntity.ok(
                    beneficiaryRepository.save(beneficiary));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBeneficiary(
            @PathVariable Long id) {

        if (!beneficiaryRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        beneficiaryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
