# Fingerprint Specification: WebRTC & Network Identity

## 1. Overview
Web Real-Time Communication (WebRTC) is a critical vector for browser fingerprinting. It can expose a user's Real IP address even when they are using a VPN or Proxy, primarily through STUN/TURN candidate generation.

## 2. Leak Vectors

### 2.1 STUN/TURN Requests
- **Risk Level**: High
- **Mechanism**: The browser sends UDP packets to configured STUN servers (e.g., `stun.l.google.com:19302`) to discover its public IP and port mapping for NAT traversal.
- **Leak**: The STUN server sees the true source IP of the UDP packet. The response contains this IP, which the JavaScript application can read.

### 2.2 Local IP Enumeration (mDNS)
- **Risk Level**: Medium
- **Mechanism**: Modern browsers use mDNS to obfuscate local IPs (returning `.local` UUIDs), but legacy implementations or specific configurations can leak private IPv4 addresses (e.g., `192.168.1.50`).
- **Fingerprint**: The subnet pattern allows cross-site tracking of devices on the same LAN.

### 2.3 Media Device Enumeration
- **Risk Level**: Medium
- **Mechanism**: `navigator.mediaDevices.enumerateDevices()` returns a list of audio/video input/output devices.
- **Fingerprint**: `deviceId` and `groupId` are persistent identifiers in many browsers. The combination of available devices (e.g., "Logitech C920", "Blue Yeti") creates a unique hardware signature.

## 3. Mitigation Strategies (Harmonika Engine)

### 3.1 Network Policy: Disable Non-Proxied UDP
The engine enforces a strict networking policy where UDP traffic is only permitted if it can be routed through the configured SOCKS5 proxy.
- **Configuration**: `webrtc.policy = 'disable_non_proxied_udp'`
- **Effect**: Direct STUN requests from the user's main network interface are blocked at the socket level.

### 3.2 ICE Candidate Spoofing
Completely disabling WebRTC can trigger anti-fraud systems. Harmonika instead injects fake ICE candidates to mimic a valid connection from the Proxy IP.
- **Implementation**:
    1. Hook `RTCPeerConnection.prototype.createOffer` and `createAnswer`.
    2. Intercept the SDP (Session Description Protocol) generation.
    3. Filter out `host` candidates that contain Real LAN IPs.
    4. Inject synthetic `srflx` (Server Reflexive) candidates that match the external Proxy Exit IP.

### 3.3 Media Device Spoofing
To prevent hardware enumeration fingerprinting:
- **Audio Inputs**: Report 1 generic "Default Audio" device.
- **Video Inputs**: Report 1 generic "Virtual Camera" device.
- **IDs**: Generate random `deviceId` strings per profile session.

## 4. Validation Checks
- **Test Target**: `https://browserleaks.com/webrtc`
- **Pass Criteria**:
    - Public IP: Matches Proxy IP (Not Real ISP IP)
    - Local IP: N/A or Obfuscated (mDNS)
    - IPv6: Disabled or Leaking Proxy IPv6 only
    - RTCPeerConnection: Functional (does not throw error)