package com.example.demo.bootscamp.controller;

import com.example.demo.bootscamp.dto.Res.ShopProductRes;
import com.example.demo.bootscamp.entity.ShopEntity;
import com.example.demo.bootscamp.entity.UserEntity;
import com.example.demo.bootscamp.repository.ProductRepository;
import com.example.demo.bootscamp.repository.ResellerProductRepository;
import com.example.demo.bootscamp.repository.ShopRepository;
import com.example.demo.bootscamp.repository.UserRepository;
import com.example.demo.bootscamp.service.ShopService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/shop")
public class ShopController {

    private final ShopService shopService;
    private final ShopRepository shopRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ShopController(ShopService shopService,
                          ShopRepository shopRepository,
                          UserRepository userRepository,
                          ProductRepository productRepository) {
        this.shopService      = shopService;
        this.shopRepository   = shopRepository;
        this.userRepository   = userRepository;
        this.productRepository = productRepository;
    }

    @GetMapping("/{slug}")
    public List<ShopProductRes> getShop(@PathVariable String slug) {
        return shopService.getShopProducts(slug);
    }

    @GetMapping("/my-shop/{userId}")
    public String getMyShop(@PathVariable Integer userId) {
        return shopService.getShopUrl(userId);
    }

    @GetMapping("/info/{slug}")
    public ResponseEntity<Map<String, Object>> getShopInfo(@PathVariable String slug) {
        return shopRepository.findByShopSlug(slug)
                .map(shop -> {
                    Map<String, Object> res = new HashMap<>();
                    res.put("id",       shop.getId());
                    res.put("shopName", shop.getShopName());
                    res.put("shopSlug", shop.getShopSlug());
                    res.put("userId",   shop.getUserId());
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ✅ Public: ดึงร้านทั้งหมดที่ approved พร้อมจำนวนสินค้า
    @GetMapping("/all/approved")
    public List<Map<String, Object>> getAllApprovedShops() {
        return shopRepository.findAll().stream()
                .filter(shop -> userRepository.findById(shop.getUserId())
                        .map(u -> "approved".equals(u.getStatus()))
                        .orElse(false))
                .map(shop -> {
                    // นับจำนวนสินค้าในร้านนี้
                    long productCount = productRepository.getProductsByShopSlug(shop.getShopSlug()).size();
                    Map<String, Object> res = new HashMap<>();
                    res.put("shopName",     shop.getShopName());
                    res.put("shopSlug",     shop.getShopSlug());
                    res.put("productCount", productCount); // ✅ จำนวนสินค้า
                    return res;
                })
                .collect(Collectors.toList());
    }
}