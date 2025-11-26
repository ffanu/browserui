import React, { useState } from 'react';
import { Icons } from '../constants';

const SPECS: Record<string, string> = {
  'fingerprint_spec.md': `# Fingerprint Specification: WebRTC & Network Identity

## 1. Overview
Web Real-Time Communication (WebRTC) is a critical vector for browser fingerprinting. It can expose a user's Real IP address even when they are using a VPN or Proxy, primarily through STUN/TURN candidate generation.

## 2. Leak Vectors

### 2.1 STUN/TURN Requests
- **Risk Level**: High
- **Mechanism**: The browser sends UDP packets to configured STUN servers (e.g., \`stun.l.google.com:19302\`) to discover its public IP and port mapping for NAT traversal.
- **Leak**: The STUN server sees the true source IP of the UDP packet. The response contains this IP, which the JavaScript application can read.

### 2.2 Local IP Enumeration (mDNS)
- **Risk Level**: Medium
- **Mechanism**: Modern browsers use mDNS to obfuscate local IPs (returning \`.local\` UUIDs), but legacy implementations or specific configurations can leak private IPv4 addresses (e.g., \`192.168.1.50\`).
- **Fingerprint**: The subnet pattern allows cross-site tracking of devices on the same LAN.

### 2.3 Media Device Enumeration
- **Risk Level**: Medium
- **Mechanism**: \`navigator.mediaDevices.enumerateDevices()\` returns a list of audio/video input/output devices.
- **Fingerprint**: \`deviceId\` and \`groupId\` are persistent identifiers in many browsers. The combination of available devices (e.g., "Logitech C920", "Blue Yeti") creates a unique hardware signature.

## 3. Mitigation Strategies (Harmonika Engine)

### 3.1 Network Policy: Disable Non-Proxied UDP
The engine enforces a strict networking policy where UDP traffic is only permitted if it can be routed through the configured SOCKS5 proxy.
- **Configuration**: \`webrtc.policy = 'disable_non_proxied_udp'\`
- **Effect**: Direct STUN requests from the user's main network interface are blocked at the socket level.

### 3.2 ICE Candidate Spoofing
Completely disabling WebRTC can trigger anti-fraud systems. Harmonika instead injects fake ICE candidates to mimic a valid connection from the Proxy IP.
- **Implementation**:
    1. Hook \`RTCPeerConnection.prototype.createOffer\` and \`createAnswer\`.
    2. Intercept the SDP (Session Description Protocol) generation.
    3. Filter out \`host\` candidates that contain Real LAN IPs.
    4. Inject synthetic \`srflx\` (Server Reflexive) candidates that match the external Proxy Exit IP.

### 3.3 Media Device Spoofing
To prevent hardware enumeration fingerprinting:
- **Audio Inputs**: Report 1 generic "Default Audio" device.
- **Video Inputs**: Report 1 generic "Virtual Camera" device.
- **IDs**: Generate random \`deviceId\` strings per profile session.

## 4. Validation Checks
- **Test Target**: \`https://browserleaks.com/webrtc\`
- **Pass Criteria**:
    - Public IP: Matches Proxy IP (Not Real ISP IP)
    - Local IP: N/A or Obfuscated (mDNS)
    - IPv6: Disabled or Leaking Proxy IPv6 only
    - RTCPeerConnection: Functional (does not throw error)
`,
  'tls_spec.md': `# TLS Handshake Specification\n\n(Placeholder for TLS Specification)`,
  'network_stack.md': `# Network Stack Architecture\n\n(Placeholder for Network Stack Architecture)`
};

export const DocumentationViewer: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState('fingerprint_spec.md');

  return (
    <div className="flex h-[calc(100vh-140px)] bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-2xl">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col">
        <div className="p-4 border-b border-slate-800 font-semibold text-slate-300 flex items-center">
            <span className="mr-2"><Icons.FileText /></span> Documentation
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {Object.keys(SPECS).map(docName => (
                <button
                    key={docName}
                    onClick={() => setActiveDoc(docName)}
                    className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors ${
                        activeDoc === docName 
                        ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' 
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                    }`}
                >
                    {docName}
                </button>
            ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-slate-900 overflow-y-auto custom-scrollbar flex flex-col">
          <div className="p-8 max-w-4xl mx-auto w-full">
               <div className="prose prose-invert prose-sm max-w-none">
                   <div className="whitespace-pre-wrap font-sans text-slate-300 leading-relaxed">
                       {SPECS[activeDoc].split('\n').map((line, i) => {
                           if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-slate-100 mb-6 border-b border-slate-800 pb-2">{line.replace('# ', '')}</h1>;
                           if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-primary-400 mt-8 mb-4">{line.replace('## ', '')}</h2>;
                           if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-medium text-slate-200 mt-6 mb-3">{line.replace('### ', '')}</h3>;
                           if (line.startsWith('- ')) return <li key={i} className="ml-4 text-slate-400 mb-1">{line.replace('- ', '')}</li>;
                           if (line.match(/^\d+\. /)) return <div key={i} className="font-semibold text-slate-300 mt-4 mb-2">{line}</div>;
                           return <p key={i} className="mb-2 text-slate-400">{line}</p>;
                       })}
                   </div>
               </div>
          </div>
      </div>
    </div>
  );
};