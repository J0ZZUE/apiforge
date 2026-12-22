package com.apiforge.shared.security;

import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.util.Locale;
import java.util.Set;

/**
 * Validates upstream URLs to mitigate Server-Side Request Forgery (SSRF).
 */
public final class SsrfGuard {

    private final Set<String> demoAllowlist;

    public SsrfGuard() {
        this(Set.of());
    }

    public SsrfGuard(Set<String> demoAllowlist) {
        this.demoAllowlist = demoAllowlist == null ? Set.of() : demoAllowlist.stream()
            .map(h -> h.trim().toLowerCase(Locale.ROOT))
            .collect(java.util.stream.Collectors.toUnmodifiableSet());
    }

    public void validateUpstreamUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new IllegalArgumentException("Upstream URL must not be blank");
        }
        URI uri;
        try {
            uri = URI.create(rawUrl.trim());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Upstream URL is malformed", ex);
        }

        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (!scheme.equals("http") && !scheme.equals("https")) {
            throw new IllegalArgumentException("Upstream URL scheme must be http or https");
        }

        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw new IllegalArgumentException("Upstream URL must include a valid host");
        }

        String normalizedHost = host.toLowerCase(Locale.ROOT);
        if (demoAllowlist.contains(normalizedHost)) {
            return;
        }

        if (normalizedHost.equals("localhost") || normalizedHost.endsWith(".localhost")) {
            throw new SecurityException("Upstream host is blocked by SSRF policy: " + host);
        }

        InetAddress[] addresses;
        try {
            addresses = InetAddress.getAllByName(host);
        } catch (UnknownHostException ex) {
            throw new IllegalArgumentException("Unable to resolve upstream host: " + host, ex);
        }

        for (InetAddress addr : addresses) {
            if (isBlockedAddress(addr)) {
                throw new SecurityException("Upstream IP is blocked by SSRF policy: " + addr.getHostAddress());
            }
        }
    }

    public static boolean isBlockedAddress(InetAddress addr) {
        if (addr.isAnyLocalAddress()
            || addr.isLoopbackAddress()
            || addr.isLinkLocalAddress()
            || addr.isSiteLocalAddress()
            || addr.isMulticastAddress()) {
            return true;
        }

        if (addr instanceof Inet6Address ipv6) {
            byte[] bytes = ipv6.getAddress();
            // Unique local addresses fc00::/7
            int first = bytes[0] & 0xFF;
            if ((first & 0xFE) == 0xFC) {
                return true;
            }
        }

        byte[] b = addr.getAddress();
        if (b.length == 4) {
            int o1 = b[0] & 0xFF;
            int o2 = b[1] & 0xFF;
            // Carrier-grade NAT 100.64.0.0/10
            if (o1 == 100 && o2 >= 64 && o2 <= 127) {
                return true;
            }
            // Link-local / cloud metadata 169.254.0.0/16
            if (o1 == 169 && o2 == 254) {
                return true;
            }
            // Private RFC1918
            if (o1 == 10) {
                return true;
            }
            if (o1 == 172 && o2 >= 16 && o2 <= 31) {
                return true;
            }
            if (o1 == 192 && o2 == 168) {
                return true;
            }
            // Unspecified 0.0.0.0/8
            if (o1 == 0) {
                return true;
            }
        }
        return false;
    }
}
