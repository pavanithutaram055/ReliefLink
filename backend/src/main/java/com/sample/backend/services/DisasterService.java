package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.AffectedArea;
import com.sample.backend.models.DisasterEvent;
import com.sample.backend.models.User;
import com.sample.backend.models.WeatherObservation;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.DisasterEventRepository;
import com.sample.backend.repository.WeatherObservationRepository;

@Service
public class DisasterService {

    private final DisasterEventRepository disasterRepository;
    private final AffectedAreaRepository areaRepository;
    private final WeatherObservationRepository weatherRepository;
    private final AuditService auditService;

    public DisasterService(
            DisasterEventRepository disasterRepository,
            AffectedAreaRepository areaRepository,
            WeatherObservationRepository weatherRepository,
            AuditService auditService) {
        this.disasterRepository = disasterRepository;
        this.areaRepository = areaRepository;
        this.weatherRepository = weatherRepository;
        this.auditService = auditService;
    }

    public List<Map<String, Object>> getAllDisasters() {
        return disasterRepository.findAll().stream().map(ApiMappers::disasterEvent).toList();
    }

    public Map<String, Object> getDisasterById(Long id) {
        DisasterEvent d = disasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disaster event not found: " + id));
        return ApiMappers.disasterEvent(d);
    }

    @Transactional
    public Map<String, Object> createDisaster(Map<String, Object> body, User actor) {
        String name = str(body, "disaster_name", "disasterName");
        if (name == null || name.isBlank()) {
            throw new BadRequestException("disaster_name is required");
        }
        DisasterEvent d = new DisasterEvent();
        d.setDisasterName(name.trim());
        d.setDisasterType(str(body, "disaster_type", "disasterType"));
        String start = str(body, "start_date", "startDate");
        d.setStartDate(start != null ? LocalDate.parse(start) : LocalDate.now());
        String end = str(body, "end_date", "endDate");
        if (end != null) {
            d.setEndDate(LocalDate.parse(end));
        }
        String status = str(body, "status");
        d.setStatus(status != null ? status.trim().toUpperCase() : "ACTIVE");

        DisasterEvent saved = disasterRepository.save(d);
        auditService.record(actor, "DISASTER_CREATED", "disaster_events#" + saved.getId(),
                null, saved.getStatus(), saved.getDisasterName());
        return ApiMappers.disasterEvent(saved);
    }

    @Transactional
    public Map<String, Object> updateDisaster(Long id, Map<String, Object> body, User actor) {
        DisasterEvent d = disasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disaster event not found: " + id));
        String name = str(body, "disaster_name", "disasterName");
        if (name != null) d.setDisasterName(name.trim());
        String type = str(body, "disaster_type", "disasterType");
        if (type != null) d.setDisasterType(type.trim());
        String start = str(body, "start_date", "startDate");
        if (start != null) d.setStartDate(LocalDate.parse(start));
        String end = str(body, "end_date", "endDate");
        if (end != null) d.setEndDate(LocalDate.parse(end));
        String status = str(body, "status");
        if (status != null) d.setStatus(status.trim().toUpperCase());

        DisasterEvent saved = disasterRepository.save(d);
        auditService.record(actor, "DISASTER_UPDATED", "disaster_events#" + id, null, saved.getStatus(), saved.getDisasterName());
        return ApiMappers.disasterEvent(saved);
    }

    public List<Map<String, Object>> getAllAffectedAreas(Long disasterEventId, String district) {
        return areaRepository.findAll().stream()
                .filter(a -> disasterEventId == null || disasterEventId.equals(a.getDisasterEventId()))
                .filter(a -> district == null || district.isBlank() || (a.getDistrict() != null && a.getDistrict().equalsIgnoreCase(district)))
                .map(ApiMappers::affectedArea)
                .toList();
    }

    public Map<String, Object> getAffectedAreaById(Long id) {
        AffectedArea a = areaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Affected area not found: " + id));
        return ApiMappers.affectedArea(a);
    }

    @Transactional
    public Map<String, Object> createAffectedArea(Map<String, Object> body, User actor) {
        String areaName = str(body, "area_name", "areaName");
        if (areaName == null || areaName.isBlank()) {
            throw new BadRequestException("area_name is required");
        }
        AffectedArea a = new AffectedArea();
        Long disasterId = lng(body, "disaster_event_id", "disasterEventId");
        if (disasterId != null) {
            disasterRepository.findById(disasterId)
                    .orElseThrow(() -> new ResourceNotFoundException("Disaster event not found: " + disasterId));
            a.setDisasterEventId(disasterId);
        }
        a.setAreaName(areaName.trim());
        a.setDistrict(str(body, "district"));
        a.setState(str(body, "state"));
        String lat = str(body, "latitude");
        String lngVal = str(body, "longitude");
        if (lat != null) a.setLatitude(new BigDecimal(lat));
        if (lngVal != null) a.setLongitude(new BigDecimal(lngVal));
        String sev = str(body, "severity_level", "severityLevel");
        a.setSeverityLevel(sev != null ? sev.trim().toUpperCase() : "MODERATE");
        String vs = str(body, "verification_status", "verificationStatus");
        a.setVerificationStatus(vs != null ? vs.trim().toUpperCase() : "PENDING");

        AffectedArea saved = areaRepository.save(a);
        auditService.record(actor, "AFFECTED_AREA_CREATED", "affected_areas#" + saved.getId(),
                null, saved.getSeverityLevel(), saved.getAreaName() + ", " + saved.getDistrict());
        return ApiMappers.affectedArea(saved);
    }

    public List<Map<String, Object>> getWeatherObservations(String district) {
        List<WeatherObservation> list = (district != null && !district.isBlank())
                ? weatherRepository.findByDistrictIgnoreCase(district.trim())
                : weatherRepository.findAll();
        return list.stream().map(ApiMappers::weatherObservation).toList();
    }

    @Transactional
    public Map<String, Object> createWeatherObservation(Map<String, Object> body, User actor) {
        WeatherObservation obs = new WeatherObservation();
        obs.setAffectedAreaId(lng(body, "affected_area_id", "affectedAreaId"));
        String src = str(body, "source");
        obs.setSource(src != null ? src : "IMD");
        obs.setDistrict(str(body, "district"));
        obs.setWarningType(str(body, "warning_type", "warningType"));
        obs.setWarningLevel(str(body, "warning_level", "warningLevel"));
        obs.setIssuedAt(LocalDateTime.now());
        obs.setValidUntil(LocalDateTime.now().plusHours(24));
        obs.setSourceUrl(str(body, "source_url", "sourceUrl"));
        obs.setReviewNotes(str(body, "review_notes", "reviewNotes"));
        obs.setReviewedBy(actor.getId());

        WeatherObservation saved = weatherRepository.save(obs);
        auditService.record(actor, "WEATHER_OBSERVATION_ADDED", "weather_observations#" + saved.getId(),
                null, saved.getWarningLevel(), saved.getDistrict() + " — " + saved.getWarningType());
        return ApiMappers.weatherObservation(saved);
    }

    @Transactional
    public Map<String, Object> updateWeatherReview(Long id, String notes, User actor) {
        WeatherObservation obs = weatherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Weather observation not found: " + id));
        obs.setReviewNotes(notes);
        obs.setReviewedBy(actor.getId());
        WeatherObservation saved = weatherRepository.save(obs);
        auditService.record(actor, "WEATHER_REVIEWED", "weather_observations#" + id,
                null, obs.getWarningLevel(), notes);
        return ApiMappers.weatherObservation(saved);
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }

    private Long lng(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        return s != null ? Long.valueOf(s) : null;
    }
}
