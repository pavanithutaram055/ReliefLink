
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.models.User;
import com.sample.backend.models.VerificationRecord;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.repository.VerificationRecordRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final VerificationRecordRepository verificationRepository;

    public UserService(
            UserRepository userRepository,
            VerificationRecordRepository verificationRepository) {

        this.userRepository = userRepository;
        this.verificationRepository = verificationRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found: " + id));
    }

    public List<User> getUsersByRole(User.Role role) {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == role)
                .toList();
    }

    @Transactional
    public User updateAccountStatus(
            Long id,
            User.AccountStatus status,
            Long adminId,
            String remarks) {

        User user = getUserById(id);

        if (user.getRole() == User.Role.ADMIN) {
            throw new IllegalArgumentException(
                "Admin accounts cannot be verified through this operation");
        }

        user.setAccountStatus(status);

        User savedUser = userRepository.save(user);

        VerificationRecord record = new VerificationRecord();
        record.setUserId(id);
        record.setVerifiedBy(adminId);
        record.setVerificationType(user.getRole().name());
        record.setStatus(status.name());
        record.setRemarks(remarks);

        verificationRepository.save(record);

        return savedUser;
    }

    public List<VerificationRecord> getAllVerifications() {
        return verificationRepository.findAll();
    }

    public List<VerificationRecord> getVerificationsByUser(Long userId) {
        return verificationRepository.findAll().stream()
                .filter(record -> record.getUserId().equals(userId))
                .toList();
    }
}
