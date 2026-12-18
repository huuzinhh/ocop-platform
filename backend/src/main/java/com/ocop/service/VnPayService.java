package com.ocop.service;

import com.ocop.config.VnPayConfig;
import com.ocop.dto.order.OrderDto;
import com.ocop.dto.order.VnPayPaymentResultDto;
import com.ocop.entity.Order;
import com.ocop.entity.Payment;
import com.ocop.entity.User;
import com.ocop.repository.OrderRepository;
import com.ocop.repository.UserRepository;
import com.ocop.util.VnPayUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
@Transactional
public class VnPayService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNP_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    @Autowired
    private VnPayConfig vnPayConfig;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Tạo URL chuyển hướng sang cổng thanh toán VNPay Sandbox cho đơn hàng hợp lệ.
     */
    public String createPaymentUrl(String username, String orderCode, HttpServletRequest request) {
        if (!vnPayConfig.isConfigured()) {
            throw new IllegalStateException(
                    "Chưa cấu hình VNPay (vnpay.tmn-code và vnpay.hash-secret trong application.yml hoặc biến môi trường)."
            );
        }

        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng: " + orderCode));

        User user = userRepository.findByUsernameOrEmail(username, username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản: " + username));

        boolean isAdmin = user.getRoles().stream().anyMatch(r -> "ROLE_ADMIN".equals(r.getName()));
        if (!isAdmin && !order.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền thanh toán đơn hàng này");
        }

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalArgumentException("Đơn hàng đã bị hủy, không thể thanh toán");
        }

        Payment payment = order.getPayment();
        if (payment != null && "SUCCESS".equalsIgnoreCase(payment.getStatus())) {
            throw new IllegalArgumentException("Đơn hàng này đã được thanh toán thành công");
        }

        String txnRef = orderCode + "_" + Instant.now().getEpochSecond();
        if (payment == null) {
            payment = new Payment(order, "VNPAY", order.getTotalAmount());
            order.setPayment(payment);
        } else {
            payment.setPaymentMethod("VNPAY");
            payment.setStatus("PENDING");
            payment.setAmount(order.getTotalAmount());
        }
        payment.setTransactionRef(txnRef);
        orderRepository.save(order);

        long amountInVndSubunits = order.getTotalAmount()
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();

        ZonedDateTime now = ZonedDateTime.now(VN_ZONE);
        ZonedDateTime expire = now.plusMinutes(15);

        Map<String, String> vnpParams = new HashMap<>();
        vnpParams.put("vnp_Version", vnPayConfig.getVersion());
        vnpParams.put("vnp_Command", vnPayConfig.getCommand());
        vnpParams.put("vnp_TmnCode", vnPayConfig.getTmnCode().trim());
        vnpParams.put("vnp_Amount", String.valueOf(amountInVndSubunits));
        vnpParams.put("vnp_CurrCode", "VND");
        vnpParams.put("vnp_TxnRef", txnRef);
        vnpParams.put("vnp_OrderInfo", "Thanh toan don hang OCOP " + orderCode);
        vnpParams.put("vnp_OrderType", vnPayConfig.getOrderType());
        vnpParams.put("vnp_Locale", "vn");
        vnpParams.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        vnpParams.put("vnp_IpAddr", VnPayUtil.getClientIp(request));
        vnpParams.put("vnp_CreateDate", now.format(VNP_TIME_FORMAT));
        vnpParams.put("vnp_ExpireDate", expire.format(VNP_TIME_FORMAT));

        return VnPayUtil.buildPaymentUrl(vnPayConfig.getPayUrl(), vnpParams, vnPayConfig.getHashSecret().trim());
    }

    /**
     * Xác thực chữ ký trả về từ VNPay Return URL và cập nhật trạng thái thanh toán/đơn hàng.
     */
    public VnPayPaymentResultDto verifyAndProcessReturn(Map<String, String> params) {
        VnPayPaymentResultDto result = new VnPayPaymentResultDto();
        String txnRef = params.get("vnp_TxnRef");
        String orderCode = extractOrderCode(txnRef);
        String responseCode = params.get("vnp_ResponseCode");
        String transactionStatus = params.get("vnp_TransactionStatus");
        String transactionNo = params.get("vnp_TransactionNo");
        String bankCode = params.get("vnp_BankCode");

        result.setOrderCode(orderCode);
        result.setResponseCode(responseCode);
        result.setTransactionStatus(transactionStatus);
        result.setTransactionNo(transactionNo);
        result.setBankCode(bankCode);
        result.setAmount(parseVnpAmount(params.get("vnp_Amount")));

        if (!vnPayConfig.isConfigured()) {
            result.setValidSignature(false);
            result.setSuccess(false);
            result.setMessage("Hệ thống chưa cấu hình VNPay HashSecret");
            return result;
        }

        boolean validSignature = VnPayUtil.verifySignature(params, vnPayConfig.getHashSecret().trim());
        result.setValidSignature(validSignature);
        if (!validSignature) {
            result.setSuccess(false);
            result.setMessage("Chữ ký bảo mật VNPay không hợp lệ");
            return result;
        }

        Order order = orderRepository.findByOrderCode(orderCode).orElse(null);
        if (order == null) {
            result.setSuccess(false);
            result.setMessage("Không tìm thấy đơn hàng: " + orderCode);
            return result;
        }

        if (!isMatchingAmount(order, params.get("vnp_Amount"))) {
            result.setSuccess(false);
            result.setMessage("Số tiền thanh toán không khớp với giá trị đơn hàng");
            return result;
        }

        boolean paymentSuccess = "00".equals(responseCode)
                && (transactionStatus == null || "00".equals(transactionStatus));

        Payment payment = order.getPayment();
        if (payment == null) {
            payment = new Payment(order, "VNPAY", order.getTotalAmount());
            order.setPayment(payment);
        }

        if (paymentSuccess) {
            if (!"SUCCESS".equalsIgnoreCase(payment.getStatus())) {
                payment.setPaymentMethod("VNPAY");
                payment.setStatus("SUCCESS");
                payment.setPaymentTime(LocalDateTime.now());
                if (transactionNo != null && !transactionNo.isBlank()) {
                    payment.setTransactionRef("VNPAY-" + transactionNo);
                }
                if ("PENDING".equalsIgnoreCase(order.getStatus())) {
                    order.setStatus("CONFIRMED");
                }
                if (order.getShipment() != null && "PREPARING".equalsIgnoreCase(order.getShipment().getStatus())) {
                    order.getShipment().setStatus("IN_TRANSIT");
                }
                orderRepository.save(order);
            }
            result.setSuccess(true);
            result.setMessage("Thanh toán VNPay thành công! Đơn hàng đã được xác nhận.");
        } else {
            if (!"SUCCESS".equalsIgnoreCase(payment.getStatus())) {
                payment.setPaymentMethod("VNPAY");
                payment.setStatus("FAILED");
                orderRepository.save(order);
            }
            result.setSuccess(false);
            result.setMessage("Giao dịch chưa hoàn tất hoặc đã bị hủy (Mã phản hồi: " + responseCode + ").");
        }

        result.setOrder(OrderDto.fromEntity(order));
        return result;
    }

    /**
     * Xử lý webhook IPN từ server VNPay (khi deploy public domain hoặc qua ngrok).
     */
    public Map<String, String> processIpn(Map<String, String> params) {
        if (!vnPayConfig.isConfigured() || !VnPayUtil.verifySignature(params, vnPayConfig.getHashSecret().trim())) {
            return Map.of("RspCode", "97", "Message", "Invalid Checksum");
        }

        String orderCode = extractOrderCode(params.get("vnp_TxnRef"));
        Order order = orderRepository.findByOrderCode(orderCode).orElse(null);
        if (order == null) {
            return Map.of("RspCode", "01", "Message", "Order not Found");
        }

        if (!isMatchingAmount(order, params.get("vnp_Amount"))) {
            return Map.of("RspCode", "04", "Message", "Invalid Amount");
        }

        Payment payment = order.getPayment();
        if (payment != null && "SUCCESS".equalsIgnoreCase(payment.getStatus())) {
            return Map.of("RspCode", "02", "Message", "Order already confirmed");
        }

        verifyAndProcessReturn(params);
        return Map.of("RspCode", "00", "Message", "Confirm Success");
    }

    private String extractOrderCode(String txnRef) {
        if (txnRef == null) {
            return "";
        }
        int idx = txnRef.indexOf('_');
        return idx > 0 ? txnRef.substring(0, idx) : txnRef;
    }

    private BigDecimal parseVnpAmount(String rawAmount) {
        if (rawAmount == null || rawAmount.isBlank()) {
            return BigDecimal.ZERO;
        }
        try {
            return new BigDecimal(rawAmount).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } catch (NumberFormatException e) {
            return BigDecimal.ZERO;
        }
    }

    private boolean isMatchingAmount(Order order, String rawAmount) {
        if (rawAmount == null || rawAmount.isBlank() || order.getTotalAmount() == null) {
            return false;
        }
        try {
            long expected = order.getTotalAmount()
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(0, RoundingMode.HALF_UP)
                    .longValue();
            long actual = Long.parseLong(rawAmount);
            return expected == actual;
        } catch (NumberFormatException e) {
            return false;
        }
    }
}
