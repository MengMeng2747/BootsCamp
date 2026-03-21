package com.example.demo.bootscamp.service;

import com.example.demo.bootscamp.dto.Req.LoginReq;
import com.example.demo.bootscamp.entity.UserEntity;
import com.example.demo.bootscamp.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class LoginService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public LoginService(UserRepository userRepository,
                        BCryptPasswordEncoder passwordEncoder) {
        this.userRepository  = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String login(LoginReq req) {

        Optional<UserEntity> userOpt = userRepository.findByEmail(req.getEmail());

        // BR-18: ตรวจสอบว่ามีอีเมลนี้ในระบบหรือไม่
        if (userOpt.isEmpty()) {
            throw new RuntimeException("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }

        UserEntity user = userOpt.get();

        // ✅ เช็ค password กับ BCrypt hash ใน DB
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }

        // --- เพิ่มการตรวจสอบ Role (Admin หรือ Reseller) ---

        // 1. ถ้าเป็น Admin ให้ข้ามไปหน้า Admin Dashboard ทันที (ปกติ Admin ไม่ต้องรออนุมัติ)
        if ("admin".equalsIgnoreCase(user.getRole())) {
            return "/admin/dashboard";
        }

        // 2. ถ้าไม่ใช่ Admin ให้เช็คว่าเป็น Reseller หรือไม่
        if (!"reseller".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException("บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ");
        }

        // --- ตรวจสอบสถานะ (เฉพาะกลุ่ม Reseller) ---

        // BR-16: บัญชีรออนุมัติ
        if ("pending".equalsIgnoreCase(user.getStatus())) {
            return "บัญชีรออนุมัติ กรุณารอการติดต่อ";
        }

        // BR-17: บัญชีถูกปฏิเสธ
        if ("rejected".equalsIgnoreCase(user.getStatus())) {
            return "บัญชีนี้ไม่ได้รับการอนุมัติ";
        }

        // BR-15: Login สำเร็จสำหรับ Reseller
        return "/reseller/dashboard";
    }
}