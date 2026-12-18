package com.sample.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.AidNeed;

import jakarta.persistence.LockModeType;

@Repository
public interface AidNeedRepository extends JpaRepository<AidNeed, Long> {

    List<AidNeed> findByAffectedAreaId(Long affectedAreaId);

    List<AidNeed> findByStatus(String status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM AidNeed a WHERE a.id = :id")
    Optional<AidNeed> findByIdForUpdate(@Param("id") Long id);
}
