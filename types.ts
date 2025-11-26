
import React from 'react';

export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  description?: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  items: string[];
}

export interface FingerprintMetric {
  category: string;
  score: number; // 0 to 100
  fullMark: number;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface Profile {
  id: string;
  name: string;
  browser: string;
  os: string;
  resolution: string;
  location: string;
  status: 'active' | 'idle';
  lastUsed: string;
  userAgent: string;
  platform: string;
}

export interface Cookie {
  id: string;
  name: string;
  value: string;
  domain: string;
  path: string;
  secure: boolean;
  httpOnly: boolean;
  sameSite: 'Strict' | 'Lax' | 'None';
  expiration: string;
}

export interface FingerprintConfig {
  navigator: {
    userAgent: string;
    platform: string;
    hardwareConcurrency: number;
    deviceMemory: number;
    language: string;
  };
  webgl: {
    vendor: string;
    renderer: string;
  };
  canvas: {
    noiseLevel: number; // 0 to 100
    shift: number;
  };
  audio: {
    noiseLevel: number; // 0 to 100
  };
  webrtc: {
    spoofIp: string; // Local IP
    spoofPublicIp: string; // Public IP for ICE candidates
    iceSpoofing: boolean;
    policy: 'allow_all' | 'disable_non_proxied_udp' | 'public_interface_only';
  };
  mediaDevices: {
    audioInputs: number;
    videoInputs: number;
    audioOutputs: number;
    spoofIds: boolean;
  };
}

export interface StorageItem {
  key: string;
  value: string;
}

export interface IDBDatabaseInfo {
  name: string;
  version: number;
  objectStores: string[];
}

export interface ServiceWorkerInfo {
  id: string;
  scope: string;
  url: string;
  status: 'installing' | 'activated' | 'redundant';
}

export interface ClientHintsConfig {
  brands: { brand: string; version: string }[];
  mobile: boolean;
  platform: string;
  platformVersion: string;
  architecture: string;
  bitness: string;
  model: string;
  fullVersionList: boolean;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  active: boolean;
  securityState: 'secure' | 'insecure' | 'mixed';
  isLoading: boolean;
  history: string[];
  currentIndex: number;
}

export interface ProcessInfo {
  pid: number;
  type: 'browser' | 'gpu' | 'network' | 'renderer' | 'extension';
  name: string;
  cpu: number;
  memory: number;
  status: 'running' | 'sleeping' | 'suspended';
  children?: ProcessInfo[];
}

export interface Extension {
  id: string;
  name: string;
  version: string;
  description: string;
  enabled: boolean;
  permissions: string[];
  backgroundStatus: 'active' | 'idle' | 'suspended';
  icon?: React.ReactNode;
}

export interface CloudSession {
  profile_id: string;
  status: 'running' | 'stopping' | 'error';
  ip_address: string;
  port_cdp: number;
  port_proxy: number;
  ws_endpoint: string;
  uptime: string;
}

export interface ApiLog {
  id: string;
  method: 'POST' | 'GET' | 'DELETE';
  endpoint: string;
  status: number;
  timestamp: string;
  latency: string;
  payload?: string;
  response?: string;
}
