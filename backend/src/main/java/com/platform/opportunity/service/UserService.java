package com.platform.opportunity.service;

import com.platform.opportunity.dto.AuthResponse;
import com.platform.opportunity.dto.LoginRequest;
import com.platform.opportunity.dto.ProfileUpdateRequest;
import com.platform.opportunity.dto.RegisterRequest;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.exception.ResourceNotFoundException;
import com.platform.opportunity.repository.UserRepository;
import com.platform.opportunity.config.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public User registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered!");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setBranch(request.getBranch());
        user.setYear(request.getYear());
        user.setCgpa(request.getCgpa());
        user.setSkills(request.getSkills());
        user.setInterests(request.getInterests());
        user.setRole("ROLE_STUDENT"); // Default role

        return userRepository.save(user);
    }

    public AuthResponse loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid password credentials");
        }

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole());
        return new AuthResponse(token, user.getEmail(), user.getRole(), user.getName());
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found: " + email));
    }

    @Transactional
    public User updateProfile(String email, ProfileUpdateRequest request) {
        User user = getUserByEmail(email);

        if (request.getName() != null) user.setName(request.getName());
        if (request.getBranch() != null) user.setBranch(request.getBranch());
        if (request.getYear() != null) user.setYear(request.getYear());
        if (request.getCgpa() != null) user.setCgpa(request.getCgpa());
        if (request.getSkills() != null) user.setSkills(request.getSkills());
        if (request.getInterests() != null) user.setInterests(request.getInterests());

        return userRepository.save(user);
    }

    @Transactional
    public void resetPasswordMock(String email) {
        User user = getUserByEmail(email);
        // Set password to default reset password 'reset123'
        user.setPassword(passwordEncoder.encode("reset123"));
        userRepository.save(user);
        System.out.println("Mocking Password Reset for: " + email + ". New Password is 'reset123'");
    }
}
