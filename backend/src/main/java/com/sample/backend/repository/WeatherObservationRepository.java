package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.WeatherObservation;

@Repository
public interface WeatherObservationRepository extends JpaRepository<WeatherObservation, Long> {

    List<WeatherObservation> findByDistrictIgnoreCase(String district);

    List<WeatherObservation> findByAffectedAreaId(Long affectedAreaId);
}
