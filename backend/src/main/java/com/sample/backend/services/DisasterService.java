
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sample.backend.models.DisasterEvent;
import com.sample.backend.models.AffectedArea;
import com.sample.backend.models.WeatherObservation;

import com.sample.backend.repository.DisasterEventRepository;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.WeatherObservationRepository;

@Service
public class DisasterService {

    private final DisasterEventRepository disasterRepository;
    private final AffectedAreaRepository areaRepository;
    private final WeatherObservationRepository weatherRepository;

    public DisasterService(
            DisasterEventRepository disasterRepository,
            AffectedAreaRepository areaRepository,
            WeatherObservationRepository weatherRepository) {

        this.disasterRepository = disasterRepository;
        this.areaRepository = areaRepository;
        this.weatherRepository = weatherRepository;
    }

    public List<DisasterEvent> getAllDisasters() {
        return disasterRepository.findAll();
    }

    public DisasterEvent getDisasterById(Long id) {
        return disasterRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Disaster not found"));
    }

    public DisasterEvent createDisaster(DisasterEvent disaster) {
        return disasterRepository.save(disaster);
    }

    public DisasterEvent updateDisaster(
            Long id, DisasterEvent updated) {

        DisasterEvent disaster = getDisasterById(id);

        disaster.setDisasterName(updated.getDisasterName());
        disaster.setDisasterType(updated.getDisasterType());
        disaster.setStartDate(updated.getStartDate());
        disaster.setEndDate(updated.getEndDate());
        disaster.setStatus(updated.getStatus());

        return disasterRepository.save(disaster);
    }

    public List<AffectedArea> getAllAffectedAreas() {
        return areaRepository.findAll();
    }

    public AffectedArea getAffectedAreaById(Long id) {
        return areaRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Affected area not found"));
    }

    public AffectedArea createAffectedArea(AffectedArea area) {
        return areaRepository.save(area);
    }

    public List<WeatherObservation> getWeatherObservations() {
        return weatherRepository.findAll();
    }

    public WeatherObservation createWeatherObservation(
            WeatherObservation observation) {

        return weatherRepository.save(observation);
    }

    public WeatherObservation updateWeatherReview(
            Long id, String notes, Long reviewerId) {

        WeatherObservation observation =
                weatherRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Weather observation not found"));

        observation.setReviewNotes(notes);
        observation.setReviewedBy(reviewerId);

        return weatherRepository.save(observation);
    }
}
