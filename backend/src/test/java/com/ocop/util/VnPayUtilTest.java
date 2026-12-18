package com.ocop.util;

import org.junit.jupiter.api.Test;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class VnPayUtilTest {

    private static final String TEST_SECRET = "TESTSECRETKEY1234567890";

    @Test
    void buildPaymentUrlAndVerifySignatureRoundTrip() {
        Map<String, String> params = new HashMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", "TESTTMN1");
        params.put("vnp_Amount", "15000000");
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", "OCOP-20261208-1001_1733665200");
        params.put("vnp_OrderInfo", "Thanh toan don hang OCOP OCOP-20261208-1001");
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", "http://localhost:5173/payment-result");
        params.put("vnp_IpAddr", "127.0.0.1");
        params.put("vnp_CreateDate", "20261208204500");

        String paymentUrl = VnPayUtil.buildPaymentUrl(
                "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
                params,
                TEST_SECRET
        );

        assertTrue(paymentUrl.contains("vnp_SecureHash="));

        // Giả lập Spring @RequestParam giải mã query string khi VNPay redirect về
        URI uri = URI.create(paymentUrl);
        Map<String, String> decodedParams = new HashMap<>();
        for (String pair : uri.getRawQuery().split("&")) {
            int idx = pair.indexOf('=');
            String key = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
            String val = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
            decodedParams.put(key, val);
        }

        assertTrue(VnPayUtil.verifySignature(decodedParams, TEST_SECRET));

        // Giả mạo số tiền phải bị từ chối
        decodedParams.put("vnp_Amount", "100");
        assertFalse(VnPayUtil.verifySignature(decodedParams, TEST_SECRET));
    }

    @Test
    void verifySignatureRejectsMissingOrInvalidSecret() {
        Map<String, String> params = new HashMap<>();
        params.put("vnp_TxnRef", "OCOP-1");
        params.put("vnp_Amount", "5000000");
        assertFalse(VnPayUtil.verifySignature(params, TEST_SECRET));

        params.put("vnp_SecureHash", "deadbeef");
        assertFalse(VnPayUtil.verifySignature(params, TEST_SECRET));
        assertFalse(VnPayUtil.verifySignature(params, ""));
    }
}
