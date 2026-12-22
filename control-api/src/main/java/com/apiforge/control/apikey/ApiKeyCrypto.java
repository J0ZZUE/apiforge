package com.apiforge.control.apikey;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Generates API keys (af_live_<prefix>_<secret>) and computes constant-time HMAC-SHA256 hashes.
 */
public final class ApiKeyCrypto {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String HMAC_ALGO = "HmacSHA256";

    private ApiKeyCrypto() {
    }

    public static GeneratedKey generate(String hmacSecret) {
        byte[] prefixBytes = new byte[4];
        RANDOM.nextBytes(prefixBytes);
        String prefix = HexFormat.of().formatHex(prefixBytes);

        byte[] secretBytes = new byte[24];
        RANDOM.nextBytes(secretBytes);
        String secret = Base64.getUrlEncoder().withoutPadding().encodeToString(secretBytes);

        String plainKey = "af_live_" + prefix + "_" + secret;
        String hash = hmacSha256(plainKey, hmacSecret);
        return new GeneratedKey(prefix, plainKey, hash);
    }

    public static String hmacSha256(String plainKey, String hmacSecret) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            mac.init(new SecretKeySpec(hmacSecret.getBytes(StandardCharsets.UTF_8), HMAC_ALGO));
            byte[] digest = mac.doFinal(plainKey.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute HMAC-SHA256 for API key", ex);
        }
    }

    public static boolean matches(String plainKey, String expectedHash, String hmacSecret) {
        String actual = hmacSha256(plainKey, hmacSecret);
        return MessageDigest.isEqual(
            actual.getBytes(StandardCharsets.UTF_8),
            expectedHash.getBytes(StandardCharsets.UTF_8)
        );
    }

    public record GeneratedKey(String prefix, String plainKey, String hash) {
    }
}
