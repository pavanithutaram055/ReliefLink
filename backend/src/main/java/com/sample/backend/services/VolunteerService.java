
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sample.backend.models.VolunteerProfile;
import com.sample.backend.repository.VolunteerProfileRepository;

@Service
public class VolunteerService {

    private final VolunteerProfileRepository repository;

    public VolunteerService(VolunteerProfileRepository repository) {
        this.repository = repository;
    }

    public List<VolunteerProfile> getAllVolunteers() {
        return repository.findAll();
    }

    public VolunteerProfile getVolunteerById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Volunteer not found"));
    }

    public VolunteerProfile createVolunteer(VolunteerProfile volunteer) {
        return repository.save(volunteer);
    }

    public VolunteerProfile updateVolunteer(
            Long id, VolunteerProfile updated) {

        VolunteerProfile volunteer = getVolunteerById(id);

        volunteer.setAvailability(updated.getAvailability());
        volunteer.setSkills(updated.getSkills());
        volunteer.setVehicleType(updated.getVehicleType());
        volunteer.setMaxCapacity(updated.getMaxCapacity());

        return repository.save(volunteer);
    }

    public VolunteerProfile updateAvailability(
            Long id, String availability) {

        VolunteerProfile volunteer = getVolunteerById(id);
        volunteer.setAvailability(availability);

        return repository.save(volunteer);
    }
}
