package com.platform.opportunity.controller;

import com.platform.opportunity.dto.AuthResponse;
import com.platform.opportunity.dto.ForgotPasswordRequest;
import com.platform.opportunity.dto.LoginRequest;
import com.platform.opportunity.dto.RegisterRequest;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<User> register(@Valid @RequestBody RegisterRequest request) {
        User registered = userService.registerUser(request);
        return new ResponseEntity<>(registered, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = userService.loginUser(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        userService.resetPasswordMock(request.getEmail());
        Map<String, String> response = new HashMap<>();
        response.put("message", "A password reset link was sent to your email. Your password is reset to temporary: 'reset123'.");
        return ResponseEntity.ok(response);
    }
}
