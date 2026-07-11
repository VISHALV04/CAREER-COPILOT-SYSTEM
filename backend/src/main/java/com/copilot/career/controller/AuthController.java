package com.copilot.career.controller;

import com.copilot.career.dto.JwtResponseDto;
import com.copilot.career.dto.UserLoginDto;
import com.copilot.career.dto.UserSignupDto;
import com.copilot.career.entity.User;
import com.copilot.career.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserSignupDto signupDto) {
        User user = userService.registerUser(signupDto);
        Map<String, String> response = new HashMap<>();
        response.put("message", "User registered successfully");
        response.put("username", user.getUsername());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponseDto> authenticateUser(@Valid @RequestBody UserLoginDto loginDto) {
        JwtResponseDto response = userService.authenticateUser(loginDto);
        return ResponseEntity.ok(response);
    }
}
