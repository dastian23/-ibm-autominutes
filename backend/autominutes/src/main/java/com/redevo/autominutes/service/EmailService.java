package com.redevo.autominutes.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String to, String resetLink) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Autominutes - Reset your password");
        message.setText("To reset your password, click the link below:\n\n" + resetLink + "\n\nThis link will expire in 1 hour.\n\nIf you did not request a password reset, please ignore this email.");
        mailSender.send(message);
    }
}
