package com.ocop.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String fullName, String otp) {
        if (mailSender == null || fromEmail == null || fromEmail.isBlank()) {
            throw new IllegalStateException(
                    "Chưa cấu hình email gửi OTP (spring.mail.username và spring.mail.password trong application.yml)."
            );
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sàn Đặc Sản OCOP Việt Nam");
            helper.setTo(toEmail);
            helper.setSubject("[OCOP Việt Nam] Mã xác nhận đặt lại mật khẩu");

            String displayName = (fullName != null && !fullName.isBlank()) ? fullName : toEmail;
            String html = """
                <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #d1fae5; border-radius: 12px;">
                  <h2 style="color: #1b5e20; margin-top: 0;">Khôi phục mật khẩu tài khoản OCOP</h2>
                  <p>Xin chào <strong>%s</strong>,</p>
                  <p>Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản trên <strong>Sàn Đặc Sản OCOP Việt Nam</strong>.</p>
                  <p style="margin: 20px 0;">Mã xác nhận OTP của bạn là:</p>
                  <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1b5e20; background: #ecfdf5; padding: 14px 20px; text-align: center; border-radius: 8px; border: 1px dashed #10b981;">
                    %s
                  </div>
                  <p style="color: #64748b; font-size: 13px; margin-top: 20px;">
                    Mã có hiệu lực trong <strong>10 phút</strong>. Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.
                  </p>
                </div>
                """.formatted(displayName, otp);

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Không thể gửi email OTP: " + e.getMessage(), e);
        }
    }
}
