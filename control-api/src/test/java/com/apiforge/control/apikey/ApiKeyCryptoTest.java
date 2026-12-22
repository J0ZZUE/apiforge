package com.apiforge.control.apikey;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ApiKeyCryptoTest {

    @Test
    void generatesUniqueKeysAndVerifiesHmac() {
        String secret = "test-hmac-secret";
        ApiKeyCrypto.GeneratedKey first = ApiKeyCrypto.generate(secret);
        ApiKeyCrypto.GeneratedKey second = ApiKeyCrypto.generate(secret);

        assertTrue(first.plainKey().startsWith("af_live_" + first.prefix() + "_"));
        assertNotEquals(first.plainKey(), second.plainKey());
        assertTrue(ApiKeyCrypto.matches(first.plainKey(), first.hash(), secret));
        assertFalse(ApiKeyCrypto.matches(second.plainKey(), first.hash(), secret));
    }
}
