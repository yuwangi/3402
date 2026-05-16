package com.bookmanagement.backend.controller;

import com.bookmanagement.backend.dto.LoginRequest;
import com.bookmanagement.backend.dto.LoginResponse;
import com.bookmanagement.backend.dto.Result;
import com.bookmanagement.backend.entity.User;
import com.bookmanagement.backend.repository.UserRepository;
import com.bookmanagement.backend.security.CustomUserDetails;
import com.bookmanagement.backend.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            User user = userDetails.getUser();

            if (user.getStatus() == 0) {
                return Result.error(403, "账号已停用 (由于违规次数达3次)");
            }

            String token = jwtUtil.generateToken(userDetails);
            
            return Result.success(new LoginResponse(
                    token, 
                    user.getUsername(), 
                    user.getIsAdmin(), 
                    user.getViolationCount()
            ));

        } catch (AuthenticationException e) {
            return Result.error(401, "用户名或密码错误");
        }
    }
}
