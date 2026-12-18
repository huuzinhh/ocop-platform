package com.ocop.controller;

import com.ocop.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/uploads")
@Tag(name = "File Uploads", description = "API tải ảnh sản phẩm OCOP từ máy lên lưu trữ máy chủ")
public class UploadController {

    private static final int MAX_FILES_PER_REQUEST = 5;
    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024 * 1024; // 10MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @PostMapping(value = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('ROLE_PRODUCER', 'ROLE_ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Tải lên tối đa 5 ảnh sản phẩm từ máy")
    public ResponseEntity<ApiResponse<List<String>>> uploadProductImages(
            @RequestParam("files") MultipartFile[] files) {

        if (files == null || files.length == 0) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Vui lòng chọn ít nhất 1 tệp ảnh"));
        }
        if (files.length > MAX_FILES_PER_REQUEST) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Chỉ được tải lên tối đa 5 ảnh cho mỗi lần chọn"));
        }

        Path productUploadDir = Paths.get(uploadDir, "products").toAbsolutePath().normalize();
        try {
            Files.createDirectories(productUploadDir);
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Không thể khởi tạo thư mục lưu ảnh: " + e.getMessage()));
        }

        List<String> uploadedUrls = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Phát hiện tệp ảnh rỗng"));
            }
            if (file.getSize() > MAX_FILE_SIZE_BYTES) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Mỗi ảnh không được vượt quá 10MB"));
            }

            String contentType = file.getContentType();
            String ext = extractExtension(file.getOriginalFilename(), contentType);
            if (!ALLOWED_EXTENSIONS.contains(ext) || (contentType != null && !contentType.toLowerCase(Locale.ROOT).startsWith("image/"))) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Định dạng không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP hoặc GIF"));
            }

            String storedFilename = UUID.randomUUID() + "." + ext;
            Path targetPath = productUploadDir.resolve(storedFilename).normalize();
            if (!targetPath.startsWith(productUploadDir)) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Tên tệp không hợp lệ"));
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                return ResponseEntity.internalServerError()
                        .body(ApiResponse.error("Lỗi khi lưu tệp ảnh: " + e.getMessage()));
            }

            String fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/products/")
                    .path(storedFilename)
                    .toUriString();
            uploadedUrls.add(fileUrl);
        }

        return ResponseEntity.ok(ApiResponse.ok(uploadedUrls, "Tải lên " + uploadedUrls.size() + " ảnh thành công"));
    }

    private String extractExtension(String originalFilename, String contentType) {
        if (originalFilename != null && originalFilename.contains(".")) {
            String ext = originalFilename.substring(originalFilename.lastIndexOf('.') + 1)
                    .toLowerCase(Locale.ROOT)
                    .replaceAll("[^a-z0-9]", "");
            if (ALLOWED_EXTENSIONS.contains(ext)) {
                return ext;
            }
        }
        if (contentType != null) {
            String ct = contentType.toLowerCase(Locale.ROOT);
            if (ct.contains("png")) return "png";
            if (ct.contains("webp")) return "webp";
            if (ct.contains("gif")) return "gif";
            if (ct.contains("jpeg") || ct.contains("jpg")) return "jpg";
        }
        return "";
    }
}
