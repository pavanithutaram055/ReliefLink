package com.sample.backend.controllers;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.dto.request.ForgotPasswordRequest;
import com.sample.backend.dto.request.LoginRequest;
import com.sample.backend.dto.request.ResetPasswordRequest;
import com.sample.backend.models.User;
import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SecurityUtils securityUtils;

    public AuthController(AuthService authService, SecurityUtils securityUtils) {
        this.authService = authService;
        this.securityUtils = securityUtils;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request.getEmail(), request.getPassword()));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me() {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(authService.getCurrentUserProfile(current));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        User current = securityUtils.getCurrentUserOrNull();
        authService.logout(authHeader, current);
        return ResponseEntity.ok(Map.of("success", true, "message", "Logged out successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authService.forgotPassword(request.getEmail()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, Object> body) {
        String token = body.get("token") != null ? body.get("token").toString() : null;
        String newPwd = body.get("new_password") != null
                ? body.get("new_password").toString()
                : (body.get("newPassword") != null ? body.get("newPassword").toString() : null);
        return ResponseEntity.ok(authService.resetPassword(token, newPwd));
    }
}
