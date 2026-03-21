package com.example.demo.bootscamp.service;

import com.example.demo.bootscamp.dto.Req.AdminLoginReq;
import com.example.demo.bootscamp.entity.UserEntity;
import com.example.demo.bootscamp.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
@Service
public class AdminService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AdminService(UserRepository userRepository,
                        BCryptPasswordEncoder passwordEncoder) {
        this.userRepository  = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserEntity login(AdminLoginReq req) {

        UserEntity user = userRepository
                .findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("อีเมลหรือรหัสผ่านไม่ถูกต้อง"));

        // ✅ ใช้ BCrypt แทนการเทียบ String ตรงๆ
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }

        if (!"admin".equals(user.getRole())) {
            throw new RuntimeException("คุณไม่มีสิทธิ์เข้าถึงส่วนนี้");
        }

        return user;
    }
}