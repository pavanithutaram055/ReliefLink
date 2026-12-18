
package com.sample.backend.services;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.models.User;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public User register(
            String fullName,
            String email,
            String password,
            String phone,
            User.Role role) {

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }

        if (role == User.Role.ADMIN) {
            throw new IllegalArgumentException(
                "Public admin registration is not allowed");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setRole(role);
        user.setAccountStatus(User.AccountStatus.PENDING);

        return userRepository.save(user);
    }

    public Map<String, Object> login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        if (user.getAccountStatus() != User.AccountStatus.VERIFIED) {
            throw new IllegalArgumentException(
                "Your account is not verified. Current status: "
                + user.getAccountStatus());
        }

        String token = jwtService.generateToken(user.getEmail());

        Map<String, Object> userData = new LinkedHashMap<>();
        userData.put("id", user.getId());
        userData.put("full_name", user.getFullName());
        userData.put("email", user.getEmail());
        userData.put("phone", user.getPhone());
        userData.put("role", user.getRole().name());
        userData.put("account_status", user.getAccountStatus().name());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", token);
        response.put("user", userData);

        return response;
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));
    }
}
