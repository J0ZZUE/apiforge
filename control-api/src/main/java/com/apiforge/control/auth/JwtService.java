package com.apiforge.control.auth;

import com.apiforge.control.config.ControlProperties;
import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JOSEObjectType;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.text.ParseException;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Signs and verifies RS256 access JWTs and publishes the local public JWKS.
 */
@Service
public class JwtService {

    private final RSAKey rsaKey;
    private final long accessTokenTtlSeconds;

    public JwtService(ControlProperties properties) {
        this.accessTokenTtlSeconds = properties.accessTokenTtlSeconds();
        try {
            KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            KeyPair pair = generator.generateKeyPair();
            this.rsaKey = new RSAKey.Builder((RSAPublicKey) pair.getPublic())
                .privateKey((RSAPrivateKey) pair.getPrivate())
                .keyID(UUID.randomUUID().toString())
                .build();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to initialize RSA key pair for JWT", ex);
        }
    }

    public String issueAccessToken(UUID userId, String email, UUID orgId, String role) {
        Instant now = Instant.now();
        Instant expires = now.plusSeconds(accessTokenTtlSeconds);
        JWTClaimsSet claims = new JWTClaimsSet.Builder()
            .subject(userId.toString())
            .claim("email", email)
            .claim("org_id", orgId.toString())
            .claim("role", role)
            .issueTime(Date.from(now))
            .expirationTime(Date.from(expires))
            .build();

        try {
            SignedJWT jwt = new SignedJWT(
                new JWSHeader.Builder(JWSAlgorithm.RS256)
                    .keyID(rsaKey.getKeyID())
                    .type(JOSEObjectType.JWT)
                    .build(),
                claims
            );
            jwt.sign(new RSASSASigner(rsaKey.toRSAPrivateKey()));
            return jwt.serialize();
        } catch (JOSEException ex) {
            throw new IllegalStateException("Failed to sign access token", ex);
        }
    }

    public VerifiedPrincipal verifyAccessToken(String token) {
        try {
            SignedJWT jwt = SignedJWT.parse(token);
            if (!jwt.verify(new RSASSAVerifier(rsaKey.toRSAPublicKey()))) {
                throw new SecurityException("Invalid JWT signature");
            }
            JWTClaimsSet claims = jwt.getJWTClaimsSet();
            if (claims.getExpirationTime() == null || claims.getExpirationTime().before(new Date())) {
                throw new SecurityException("JWT expired");
            }
            return new VerifiedPrincipal(
                UUID.fromString(claims.getSubject()),
                claims.getStringClaim("email"),
                UUID.fromString(claims.getStringClaim("org_id")),
                claims.getStringClaim("role")
            );
        } catch (ParseException | JOSEException ex) {
            throw new SecurityException("Malformed or invalid JWT", ex);
        }
    }

    public Map<String, Object> publicJwks() {
        return new JWKSet(rsaKey.toPublicJWK()).toJSONObject();
    }

    public record VerifiedPrincipal(UUID userId, String email, UUID orgId, String role) {
    }
}
