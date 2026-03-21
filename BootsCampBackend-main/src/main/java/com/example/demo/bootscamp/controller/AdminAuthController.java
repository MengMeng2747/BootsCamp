package com.example.demo.bootscamp.controller;

import com.example.demo.bootscamp.config.JwtUtil;
import com.example.demo.bootscamp.dto.Req.AdminLoginReq;
import com.example.demo.bootscamp.entity.UserEntity;
import com.example.demo.bootscamp.service.AdminService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminAuthController {

    private final AdminService adminService;
    private final JwtUtil jwtUtil;

    public AdminAuthController(AdminService adminService, JwtUtil jwtUtil) {
        this.adminService = adminService;
        this.jwtUtil      = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AdminLoginReq req, HttpSession session) {

        UserEntity user = adminService.login(req);

        // เก็บ Session
        session.setAttribute("adminUser", user.getId());
        session.setAttribute("role",      user.getRole());
        session.setAttribute("name",      user.getName());

        // Generate JWT
        String token = jwtUtil.generateToken(user);

        // Build response
        Map<String, Object> res = new HashMap<>();
        res.put("id",         user.getId());
        res.put("name",       user.getName());
        res.put("email",      user.getEmail());
        res.put("role",       user.getRole());
        res.put("token",      token);
        res.put("redirectTo", "/admin/dashboard");

        return ResponseEntity.ok(res);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "ออกจากระบบสำเร็จ"));
    }
}