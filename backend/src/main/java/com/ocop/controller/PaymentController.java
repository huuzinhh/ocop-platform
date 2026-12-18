package com.ocop.controller;

import com.ocop.common.ApiResponse;
import com.ocop.dto.order.VnPayCreateRequest;
import com.ocop.dto.order.VnPayPaymentResultDto;
import com.ocop.service.VnPayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments/vnpay")
@Tag(name = "VNPay Payment", description = "Các API tạo URL thanh toán và xác thực kết quả VNPay Sandbox")
public class PaymentController {

    @Autowired
    private VnPayService vnPayService;

    @PostMapping("/create")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Tạo URL thanh toán VNPay cho đơn hàng")
    public ResponseEntity<ApiResponse<Map<String, String>>> createPaymentUrl(
            Authentication authentication,
            @Valid @RequestBody VnPayCreateRequest request,
            HttpServletRequest httpRequest) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập để thanh toán"));
        }
        try {
            String paymentUrl = vnPayService.createPaymentUrl(
                    authentication.getName(),
                    request.getOrderCode(),
                    httpRequest
            );
            return ResponseEntity.ok(ApiResponse.ok(
                    Map.of("paymentUrl", paymentUrl),
                    "Tạo liên kết thanh toán VNPay thành công"
            ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(ApiResponse.error("Lỗi tạo thanh toán VNPay: " + e.getMessage()));
        }
    }

    @GetMapping("/verify")
    @Operation(summary = "Xác thực chữ ký và cập nhật đơn hàng từ tham số trả về của VNPay")
    public ResponseEntity<ApiResponse<VnPayPaymentResultDto>> verifyReturn(
            @RequestParam Map<String, String> params) {
        VnPayPaymentResultDto result = vnPayService.verifyAndProcessReturn(params);
        if (!result.isValidSignature()) {
            return ResponseEntity.badRequest().body(ApiResponse.error(result.getMessage()));
        }
        return ResponseEntity.ok(ApiResponse.ok(result, result.getMessage()));
    }

    @GetMapping("/ipn")
    @Operation(summary = "IPN Webhook nhận thông báo giao dịch trực tiếp từ máy chủ VNPay")
    public ResponseEntity<Map<String, String>> handleIpn(
            @RequestParam Map<String, String> params) {
        try {
            return ResponseEntity.ok(vnPayService.processIpn(params));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("RspCode", "99", "Message", "Unknown error"));
        }
    }
}
