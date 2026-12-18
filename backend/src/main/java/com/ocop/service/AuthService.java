package com.ocop.service;

import com.ocop.dto.auth.*;
import com.ocop.entity.Producer;
import com.ocop.entity.Role;
import com.ocop.entity.User;
import com.ocop.repository.ProducerRepository;
import com.ocop.repository.RoleRepository;
import com.ocop.repository.UserRepository;
import com.ocop.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Transactional
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private ProducerRepository producerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private EmailService emailService;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsernameOrEmail(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        String username = authentication.getName();
        User user = userRepository.findByUsernameOrEmail(username, username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        return new AuthResponse(jwt, toUserDtoWithProducer(user));
    }

    public UserDto register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Tên đăng nhập '" + request.getUsername() + "' đã tồn tại trong hệ thống");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Địa chỉ email '" + request.getEmail() + "' đã được đăng ký");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setStatus("ACTIVE");

        // Phân quyền dựa trên lựa chọn khi đăng ký
        Set<Role> roles = new HashSet<>();
        boolean isProducer = "PRODUCER".equalsIgnoreCase(request.getRole());
        String roleName = isProducer ? "ROLE_PRODUCER" : "ROLE_CUSTOMER";

        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy role: " + roleName));
        roles.add(role);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        // Tự động khởi tạo hồ sơ Nhà sản xuất (Producer) nếu chọn vai trò PRODUCER
        if (isProducer) {
            Producer producer = new Producer();
            producer.setUser(savedUser);
            String customProducerName = request.getProducerName() != null ? request.getProducerName().trim() : "";
            String fallbackName = request.getFullName() != null && !request.getFullName().trim().isEmpty()
                    ? request.getFullName().trim() : "Cơ sở " + savedUser.getUsername();
            String resolvedProducerName = !customProducerName.isEmpty() ? customProducerName : fallbackName;
            producer.setName(resolvedProducerName);
            producer.setCode("PROD-" + savedUser.getUsername().toUpperCase() + "-" + (System.currentTimeMillis() % 100000));
            producer.setDescription("Cơ sở sản xuất đặc sản OCOP " + resolvedProducerName);
            producer.setContactEmail(savedUser.getEmail());
            producer.setPhone(savedUser.getPhone());
            producer.setIsVerified(true);
            producerRepository.save(producer);
        }

        return UserDto.fromEntity(savedUser);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String username) {
        User user = userRepository.findByUsernameOrEmail(username, username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng: " + username));
        return toUserDtoWithProducer(user);
    }

    public UserDto updateProfile(String username, UpdateProfileRequest request) {
        User user = userRepository.findByUsernameOrEmail(username, username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng: " + username));

        String newEmail = request.getEmail().trim();
        if (!newEmail.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmail(newEmail)) {
            throw new IllegalArgumentException("Email này đã được sử dụng bởi tài khoản khác");
        }

        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setEmail(newEmail);

        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank()) {
                throw new IllegalArgumentException("Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu mới");
            }
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
                throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác");
            }
            user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        }

        User saved = userRepository.save(user);

        producerRepository.findByUserId(saved.getId()).ifPresent(producer -> {
            if (request.getProducerName() != null && !request.getProducerName().isBlank()) {
                producer.setName(request.getProducerName().trim());
            }
            producer.setContactEmail(saved.getEmail());
            producer.setPhone(saved.getPhone());
            producerRepository.save(producer);
        });

        return toUserDtoWithProducer(saved);
    }

    private UserDto toUserDtoWithProducer(User user) {
        UserDto dto = UserDto.fromEntity(user);
        producerRepository.findByUserId(user.getId())
                .ifPresent(producer -> dto.setProducerName(producer.getName()));
        return dto;
    }

    private record OtpEntry(String otp, Instant expiresAt) {}
    private final Map<String, OtpEntry> resetOtps = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    public Map<String, Object> forgotPassword(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản nào đăng ký với email này"));

        String otp = String.valueOf(100000 + secureRandom.nextInt(900000));
        resetOtps.put(normalizedEmail, new OtpEntry(otp, Instant.now().plusSeconds(600)));

        emailService.sendOtpEmail(user.getEmail(), user.getFullName(), otp);

        return Map.of(
                "email", user.getEmail(),
                "expiresInMinutes", 10
        );
    }

    public void resetPassword(ResetPasswordRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        OtpEntry entry = resetOtps.get(normalizedEmail);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            resetOtps.remove(normalizedEmail);
            throw new IllegalArgumentException("Mã xác nhận OTP đã hết hạn hoặc chưa được yêu cầu");
        }
        if (!entry.otp().equals(request.getOtp().trim())) {
            throw new IllegalArgumentException("Mã xác nhận OTP không chính xác");
        }

        User user = userRepository.findByEmail(request.getEmail().trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản"));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        resetOtps.remove(normalizedEmail);
    }
}
