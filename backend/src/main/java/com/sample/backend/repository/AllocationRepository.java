
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.Allocation;

@Repository
public interface AllocationRepository
        extends JpaRepository<Allocation, Long> {
}
