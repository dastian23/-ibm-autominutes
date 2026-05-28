package com.redevo.autominutes.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class FileController {

    private final Path uploadDir;

    public FileController(@Value("${app.upload.dir:uploads}") String uploadDir) throws IOException {
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadDir);
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        try {
            String originalName = file.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            String storedName = UUID.randomUUID() + extension;

            Path target = uploadDir.resolve(storedName);
            Files.copy(file.getInputStream(), target);

            String fileUrl = "/uploads/" + storedName;

            return ResponseEntity.ok(new FileUploadResponse(fileUrl, originalName, file.getContentType()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Could not upload file");
        }
    }

    private record FileUploadResponse(String fileUrl, String fileName, String fileType) {}
}
