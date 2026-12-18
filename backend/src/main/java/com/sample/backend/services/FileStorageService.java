package com.sample.backend.services;

import java.awt.Graphics2D;
import java.awt.Image;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

import javax.imageio.ImageIO;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.security.SecurityUtils;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"
    );
    private static final long MAX_BYTES = 10L * 1024 * 1024;

    @Value("${relieflink.upload.dir:uploads}")
    private String uploadDir;

    public record StoredFile(String relativePath, String sha256Hash, String perceptualHash) {}

    public StoredFile storeFile(MultipartFile file, String subFolder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("File exceeds maximum allowed size of 10MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Unsupported file type. Allowed: JPEG, PNG, WEBP, PDF");
        }

        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "application/pdf" -> ".pdf";
            default -> ".jpg";
        };

        try {
            byte[] bytes = file.getBytes();
            String sha256 = SecurityUtils.sha256Hex(bytes);
            String pHash = computePerceptualHash(bytes, sha256);

            String safeSub = subFolder.replaceAll("[^a-zA-Z0-9_-]", "");
            Path dir = Paths.get(uploadDir, safeSub).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String filename = UUID.randomUUID() + ext;
            Path target = dir.resolve(filename).normalize();
            if (!target.startsWith(dir)) {
                throw new BadRequestException("Invalid upload destination");
            }
            Files.write(target, bytes);

            return new StoredFile("/uploads/" + safeSub + "/" + filename, sha256, pHash);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store uploaded file", e);
        }
    }

    private String computePerceptualHash(byte[] bytes, String fallbackSha256) {
        try {
            BufferedImage img = ImageIO.read(new ByteArrayInputStream(bytes));
            if (img == null) {
                return fallbackSha256.substring(0, 16);
            }
            BufferedImage small = new BufferedImage(9, 8, BufferedImage.TYPE_BYTE_GRAY);
            Graphics2D g = small.createGraphics();
            g.drawImage(img.getScaledInstance(9, 8, Image.SCALE_SMOOTH), 0, 0, null);
            g.dispose();

            long hash = 0L;
            int bit = 0;
            for (int y = 0; y < 8; y++) {
                for (int x = 0; x < 8; x++) {
                    int left = small.getRGB(x, y) & 0xFF;
                    int right = small.getRGB(x + 1, y) & 0xFF;
                    if (left > right) {
                        hash |= (1L << bit);
                    }
                    bit++;
                }
            }
            return String.format("%016x", hash);
        } catch (Exception ignored) {
            return fallbackSha256.substring(0, 16);
        }
    }
}
