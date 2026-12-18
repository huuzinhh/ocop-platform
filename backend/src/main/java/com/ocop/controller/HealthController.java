package com.ocop.controller;

import com.ocop.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/health")
@Tag(name = "System Health", description = "API Kiểm tra trạng thái hoạt động của hệ thống và Database")
public class HealthController {

    private static final Duration PROBE_TIMEOUT = Duration.ofMillis(1500);

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(PROBE_TIMEOUT)
            .build();

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Value("${blockchain.rpc-url:http://127.0.0.1:8545}")
    private String blockchainRpcUrl;

    @Value("${services.ai-recommendation-url:http://localhost:8000}")
    private String aiRecommendationUrl;

    @Value("${services.n8n-url:http://localhost:5678}")
    private String n8nUrl;

    @GetMapping
    @Operation(summary = "Kiểm tra sức khỏe Backend & kết nối PostgreSQL")
    public ApiResponse<Map<String, Object>> checkHealth() {
        Map<String, Object> healthInfo = new HashMap<>();
        healthInfo.put("status", "UP");
        healthInfo.put("service", "ocop-backend");
        healthInfo.put("javaVersion", System.getProperty("java.version"));

        try {
            Integer dbTest = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            if (dbTest != null && dbTest == 1) {
                healthInfo.put("database", "CONNECTED");
                healthInfo.put("databaseEngine", "PostgreSQL");
            } else {
                healthInfo.put("database", "UNEXPECTED_RESPONSE");
            }
        } catch (Exception e) {
            healthInfo.put("database", "DISCONNECTED: " + e.getMessage());
        }

        return ApiResponse.ok(healthInfo, "Hệ thống OCOP Backend đang hoạt động ổn định");
    }

    @GetMapping("/services")
    @Operation(summary = "Kiểm tra trạng thái thực tế của PostgreSQL, Blockchain RPC, AI Recommendation và AI Chatbot n8n")
    public ApiResponse<Map<String, Object>> checkAllServices() {
        CompletableFuture<Map<String, Object>> dbFuture = CompletableFuture.supplyAsync(this::probeDatabase);
        CompletableFuture<Map<String, Object>> bcFuture = CompletableFuture.supplyAsync(this::probeBlockchain);
        CompletableFuture<Map<String, Object>> aiRecFuture = CompletableFuture.supplyAsync(this::probeAiRecommendation);
        CompletableFuture<Map<String, Object>> n8nFuture = CompletableFuture.supplyAsync(this::probeN8nChatbot);

        List<Map<String, Object>> services = List.of(
                dbFuture.join(),
                bcFuture.join(),
                aiRecFuture.join(),
                n8nFuture.join()
        );

        boolean allHealthy = services.stream().allMatch(s -> Boolean.TRUE.equals(s.get("up")));

        Map<String, Object> result = new HashMap<>();
        result.put("overallStatus", allHealthy ? "UP" : "DEGRADED");
        result.put("allHealthy", allHealthy);
        result.put("checkedAt", Instant.now().toString());
        result.put("services", services);

        return ApiResponse.ok(result, allHealthy
                ? "Tất cả dịch vụ đang hoạt động ổn định"
                : "Một số dịch vụ đang ngắt kết nối hoặc chưa khởi động");
    }

    private Map<String, Object> probeDatabase() {
        try {
            Integer dbTest = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            boolean up = dbTest != null && dbTest == 1;
            return buildServiceStatus("database", "PostgreSQL", 5432, up,
                    up ? "Đã kết nối" : "Phản hồi bất thường");
        } catch (Exception e) {
            return buildServiceStatus("database", "PostgreSQL", 5432, false, "Mất kết nối");
        }
    }

    private Map<String, Object> probeBlockchain() {
        try {
            String payload = "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(blockchainRpcUrl))
                    .timeout(PROBE_TIMEOUT)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            boolean up = response.statusCode() == 200 && response.body() != null && response.body().contains("\"result\"");
            return buildServiceStatus("blockchain", "Blockchain RPC", 8545, up,
                    up ? "Đang hoạt động" : "Phản hồi lỗi (" + response.statusCode() + ")");
        } catch (Exception e) {
            return buildServiceStatus("blockchain", "Blockchain RPC", 8545, false, "Chưa bật / Offline");
        }
    }

    private Map<String, Object> probeAiRecommendation() {
        String targetUrl = stripTrailingSlash(aiRecommendationUrl) + "/health";
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(PROBE_TIMEOUT)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            boolean up = response.statusCode() >= 200 && response.statusCode() < 400;
            return buildServiceStatus("aiRecommendation", "AI Recommendation", 8000, up,
                    up ? "Đang hoạt động" : "Phản hồi lỗi (" + response.statusCode() + ")");
        } catch (Exception e) {
            return buildServiceStatus("aiRecommendation", "AI Recommendation", 8000, false, "Chưa bật / Offline");
        }
    }

    private Map<String, Object> probeN8nChatbot() {
        String baseUrl = stripTrailingSlash(n8nUrl);
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/healthz"))
                    .timeout(PROBE_TIMEOUT)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            boolean up = response.statusCode() >= 200 && response.statusCode() < 500;
            return buildServiceStatus("aiChatbot", "AI Chatbot (n8n)", 5678, up,
                    up ? "Đang hoạt động" : "Phản hồi lỗi (" + response.statusCode() + ")");
        } catch (Exception e) {
            return buildServiceStatus("aiChatbot", "AI Chatbot (n8n)", 5678, false, "Chưa bật / Offline");
        }
    }

    private Map<String, Object> buildServiceStatus(String key, String name, int port, boolean up, String detail) {
        Map<String, Object> map = new HashMap<>();
        map.put("key", key);
        map.put("name", name);
        map.put("port", port);
        map.put("up", up);
        map.put("detail", detail);
        return map;
    }

    private String stripTrailingSlash(String url) {
        if (url == null) return "";
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
