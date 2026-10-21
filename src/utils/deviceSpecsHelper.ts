import { DeviceSpecification, DevicePlatform, DeviceResolutionMode, DeviceFormFactor } from '../types/itsm';

export const PLATFORM_SPECS_PRESETS: Record<DevicePlatform, DeviceSpecification> = {
  // ==========================================
  // RESOLUSI DESKTOP: 1. PC & LAPTOP (WINDOWS)
  // ==========================================
  windows: {
    platform: 'windows',
    platformLabel: 'Windows PC / Laptop (DxDiag)',
    formFactor: 'laptop',
    resolutionMode: 'desktop',
    toolName: 'DxDiag 10.00.22621 (DirectX Diagnostic Tool) & msinfo32',
    modelName: 'Lenovo ThinkPad T14s Gen 4 (21F8004UUS)',
    osVersion: 'Windows 11 Enterprise 64-bit (10.0, Build 22631.3880)',
    processor: '13th Gen Intel(R) Core(TM) i7-1365U (10 CPUs: 2P+8E), ~1.8GHz up to 5.2GHz vPro',
    memory: '16384 MB (16 GB) DDR5-5600 Dual-Channel Soldered',
    graphics: 'Intel(R) Iris(R) Xe Graphics (128MB Dedicated) + NVIDIA RTX A500 Laptop GPU (4GB GDDR6)',
    storage: '512 GB KIOXIA NVMe PCIe 4.0 SSD (KBG50ZNV512G, S.M.A.R.T: 99% Good, 42°C)',
    display: '14.0" WUXGA (1920 x 1200) IPS Anti-glare, 60Hz, 8-bit RGB, DirectX 12 Ultimate (FL 12_2)',
    batteryOrPower: '57 Wh Li-Polymer (Health: 96%, Cycle: 68, Rapid Charge OK, AC Adapter 65W USB-C)',
    serialOrImei: 'PF-4X89K2 (Asset Tag: WKS-FIN-88204)',
    additionalInfo: {
      'Tipe Form Factor': 'Laptop Enterprise / Workstation Windows',
      'BIOS Version': 'N3MET14W (1.14) UEFI (Release: 06/18/2024)',
      'Security Chip': 'TPM 2.0 (Enabled), Microsoft Pluton Active, Secure Boot ON',
      'Display Driver': '31.0.101.5382 (WDDM 3.1 WHQL)',
      'Network Adapter': 'Intel(R) Wi-Fi 6E AX211 160MHz + Intel I219-LM Gigabit Ethernet',
      'Audio Device': 'Realtek High Definition Audio (ALC3287) with Dolby Audio',
    },
    rawOutputSnippet: `------------------
System Information
------------------
      Time of this report: 10/20/2026, 13:28:14
             Machine name: WKS-FIN-88204
               Machine Id: {B892019A-412C-4A82-9901-C9921B098812}
         Operating System: Windows 11 Enterprise 64-bit (10.0, Build 22631)
                 Language: Indonesian (Regional Setting: Indonesian)
      System Manufacturer: LENOVO
             System Model: 21F8004UUS (ThinkPad T14s Gen 4)
                     BIOS: N3MET14W (1.14) (type: UEFI)
                Processor: 13th Gen Intel(R) Core(TM) i7-1365U (10 CPUs), ~1.8GHz
                   Memory: 16384MB RAM
      Available OS Memory: 16048MB RAM
                Page File: 5120MB used, 13448MB available
          DirectX Version: DirectX 12
      User DPI Setting: 120 DPI (125 percent)
    DWM DPI Scaling: Enabled
      DxDiag Version: 10.00.22621.0001 64bit Unicode

------------
DxDiag Notes
------------
  Display Tab 1: No problems found.
  Sound Tab 1: No problems found.
  Input Tab: No problems found.

------------------
Display Devices
------------------
           Card name: NVIDIA RTX A500 Laptop GPU
        Manufacturer: NVIDIA
           Chip type: NVIDIA RTX A500
            DAC type: Integrated RAMDAC
         Device Type: Render-Only Device
          Device Key: Enum\\PCI\\VEN_10DE&DEV_25BA&SUBSYS_22EC17AA
       Display Memory: 8192 MB
     Dedicated Memory: 4096 MB GDDR6
        Shared Memory: 4096 MB
         Driver File: C:\\Windows\\System32\\DriverStore\\FileRepository\\nvlt.inf
      Driver Version: 31.0.15.5178 (Direct3D DDI 12)
   Feature Levels: 12_2,12_1,12_0,11_1,11_0,10_1,10_0
      Driver Model: WDDM 3.1`,
  },

  // ==========================================
  // RESOLUSI DESKTOP: 2. PC & LAPTOP (MACOS)
  // ==========================================
  mac: {
    platform: 'mac',
    platformLabel: 'Apple Mac PC / Laptop (macOS System Information)',
    formFactor: 'laptop',
    resolutionMode: 'desktop',
    toolName: 'Apple System Information (system_profiler SPSoftwareDataType SPHardwareDataType)',
    modelName: 'MacBook Pro 14-inch (Nov 2023, Mac15,6)',
    osVersion: 'macOS Sonoma 14.5 (Build 23F79, Kernel: Darwin 23.5.0 xnu-10063.121.3~5/RELEASE_ARM64_T6030)',
    processor: 'Apple M3 Pro (11-Core CPU: 5 Performance @ 4.05GHz, 6 Efficiency @ 2.75GHz, 16-Core Neural Engine)',
    memory: '18 GB Unified Memory (LPDDR5-6400, 150 GB/s Memory Bandwidth)',
    graphics: 'Apple M3 Pro (14-Core GPU, Hardware-accelerated Ray Tracing, Dynamic Caching, Metal 3)',
    storage: 'Apple Fabric SSD 512 GB NVMe (APFS Container, FileVault 2 On, Read: 5120MB/s, Write: 4890MB/s)',
    display: '14.2" Liquid Retina XDR (3024 x 1964 @ 120Hz ProMotion), 1,000 nits sustained, 1,600 nits peak HDR',
    batteryOrPower: '70 Wh Li-Polymer (Health: Normal, Max Capacity: 97%, Cycle Count: 84, MagSafe 3 70W)',
    serialOrImei: 'C02GM499MD6T (UUID: 4B82A901-71B2-491C-9E21-72901AF98102)',
    additionalInfo: {
      'Tipe Form Factor': 'Laptop / Desktop Workstation Apple Mac',
      'Security Chip': 'Apple T2 / Secure Enclave Gen 3 (FileVault Active, SIP Enabled)',
      'Display Technology': 'Mini-LED with 2,540 local dimming zones, True Tone, P3 Wide Color',
      'Wi-Fi / Bluetooth': 'Wi-Fi 6E (802.11ax), Bluetooth 5.3',
      'Thunderbolt Ports': '3x Thunderbolt 4 / USB4 (up to 40 Gbps), HDMI 2.1, SDXC Slot',
      'MDM Enrollment': 'Apple Business Manager (ABM) -> Microsoft Intune Automated Device Enrollment',
    },
    rawOutputSnippet: `Hardware:

    Hardware Overview:

      Model Name: MacBook Pro
      Model Identifier: Mac15,6
      Model Number: Z1AW0003D/A
      Chip: Apple M3 Pro
      Total Number of Cores: 11 (5 performance and 6 efficiency)
      Memory: 18 GB
      System Firmware Version: 10151.121.1
      OS Loader Version: 10151.121.1
      Serial Number (system): C02GM499MD6T
      Hardware UUID: 4B82A901-71B2-491C-9E21-72901AF98102
      Provisioning UDID: 00006030-000450913A68801E
      Activation Lock Status: Enabled

Software:

    System Software Overview:

      System Version: macOS Sonoma 14.5 (23F79)
      Kernel Version: Darwin 23.5.0
      Boot Volume: Macintosh HD
      Boot Mode: Normal
      Computer Name: MBP-FIN-88204
      User Name: Rian Anggoro (rian.anggoro)
      Secure Virtual Memory: Enabled
      System Integrity Protection: Enabled
      Time since boot: 4 days, 7 hours, 12 minutes`,
  },

  // ==========================================
  // RESOLUSI DESKTOP: 3. PC & LAPTOP (LINUX)
  // ==========================================
  linux: {
    platform: 'linux',
    platformLabel: 'Linux PC / Workstation / Server (Neofetch & inxi)',
    formFactor: 'pc',
    resolutionMode: 'desktop',
    toolName: 'Linux neofetch v7.1.0, inxi -Fz & lshw / lscpu',
    modelName: 'Dell Precision 3660 Tower Workstation (Service Tag: 8K90FL2)',
    osVersion: 'Ubuntu 24.04.1 LTS x86_64 (Noble Numbat)',
    processor: 'AMD Ryzen 7 PRO 7840U w/ Radeon 780M Graphics (8 Cores, 16 Threads, 3.30GHz up to 5.10GHz)',
    memory: '32142 MiB (32 GB) DDR5-5600 SODIMM ECC (Used: 7120 MiB, Cached: 14800 MiB)',
    graphics: 'NVIDIA RTX A2000 12GB (Driver: nvidia-driver-550.90.07, CUDA 12.4) + AMD Phoenix1 (Integrated)',
    storage: '1 TB Samsung SSD 990 PRO NVMe PCIe 4.0 (ext4 root filesystem, S.M.A.R.T: Health OK, 39°C)',
    display: '27.0" Dell UltraSharp U2724D (2560 x 1440 @ 120Hz via DisplayPort 1.4, Wayland)',
    batteryOrPower: 'Desktop Workstation (Dell 500W Platinum 80 Plus Internal PSU, APC Smart-UPS 1500VA Monitored)',
    serialOrImei: '8K90FL2 (Asset Tag: WKS-DEV-99104)',
    additionalInfo: {
      'Tipe Form Factor': 'Desktop PC / Enterprise Workstation Linux',
      'Kernel': 'Linux 6.8.0-40-generic #40-Ubuntu SMP PREEMPT_DYNAMIC',
      'Desktop Environment': 'GNOME 46.0 (Display Server: Wayland)',
      'Shell': 'bash 5.2.21 / zsh 5.9',
      'System Architecture': 'x86_64, Little Endian, L1d 256 KiB, L2 8 MiB, L3 16 MiB',
      'Security Modules': 'AppArmor: Enabled, iptables/ufw Active, OpenSSH 9.6p1 Key-Auth Only',
    },
    rawOutputSnippet: `            .-/+oossssoo+/-.               tech-reza@wks-precision-3660
        \`:+ssssssssssssssssss+:\`           -----------------------------
      -+ssssssssssssssssssyyssss+-         OS: Ubuntu 24.04.1 LTS x86_64
    .ossssssssssssssssssdMMMNysssso.       Host: Precision 3660 Tower
   /ssssssssssshdmmNNmmyNMMMMhssssss/      Kernel: 6.8.0-40-generic
  +ssssssssshmydMMMMMMMNddddyssssssss+     Uptime: 14 days, 6 hours, 22 mins
 /sssssssshNMMMyhhyyyyhmNMMMNhssssssss/    Packages: 1942 (dpkg), 14 (snap)
.ssssssssdMMMNhsssssssssshNMMMdssssssss.   Shell: bash 5.2.21
+sssshhhyNMMNyssssssssssssyNMMMysssssss+   Resolution: 2560x1440 @ 120Hz
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   DE: GNOME 46.0
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   WM: Mutter (Wayland)
+sssshhhyNMMNyssssssssssssyNMMMysssssss+   Theme: Yaru-dark [GTK2/3]
.ssssssssdMMMNhsssssssssshNMMMdssssssss.   Icons: Yaru [GTK2/3]
 /sssssssshNMMMyhhyyyyhdNMMMNhssssssss/    Terminal: gnome-terminal
  +sssssssssdmydMMMMMMMMddddyssssssss+     CPU: AMD Ryzen 7 PRO 7840U (16) @ 5.10GHz
   /ssssssssssshdmNNNNmyNMMMMhssssss/      GPU: NVIDIA RTX A2000 12GB
    .ossssssssssssssssssdMMMNysssso.       GPU: AMD ATI Radeon 780M
      -+sssssssssssssssssyyyssss+-         Memory: 7120MiB / 32142MiB
        \`:+ssssssssssssssssss+:\`           Disk (/): 242G / 938G (27%)
            .-/+oossssoo+/-.               Local IP: 10.24.112.42 (enp4s0)`,
  },

  // ==========================================
  // RESOLUSI DESKTOP: 4. TABLET (ANDROID)
  // ==========================================
  tablet_android: {
    platform: 'tablet_android',
    platformLabel: 'Tablet Android (Samsung Galaxy Tab DeX)',
    formFactor: 'tablet',
    resolutionMode: 'desktop',
    toolName: 'CPU-Z for Android Tablet & Device Info HW',
    modelName: 'Samsung Galaxy Tab S9 Ultra 5G (SM-X916B)',
    osVersion: 'Android 14 (One UI 6.1 for Tablet, DeX Mode Enabled, Build UP1A.231005.007)',
    processor: 'Qualcomm Snapdragon 8 Gen 2 for Galaxy (8-Core 3.36 GHz, 4nm TSMC)',
    memory: '12288 MB (12 GB) LPDDR5X RAM @ 4200 MHz',
    graphics: 'Qualcomm Adreno 740 @ 719 MHz (Hardware Ray Tracing, Vulkan 1.3)',
    storage: '512 GB UFS 4.0 Internal Flash (Free: 412 GB, MicroSD Slot up to 1TB)',
    display: '14.6" Dynamic AMOLED 2X (2960 x 1848 px, 16:10, 120Hz LTPO, HDR10+, S-Pen Latency 2.8ms)',
    batteryOrPower: '11,200 mAh Li-Po (Health: 98%, 45W Super Fast Charging 2.0, USB-PD 3.0)',
    serialOrImei: 'R52X801KLP9 (IMEI: 359182049182014)',
    additionalInfo: {
      'Tipe Form Factor': 'Tablet Enterprise / DeX Desktop Mode',
      'Mode Antarmuka': 'Samsung Wireless / Wired DeX Active with Keyboard Cover',
      'Stylus Input': 'S-Pen Bluetooth Low Energy (Air Actions, 4096 Pressure Levels)',
      'Konektivitas': '5G Sub-6, Wi-Fi 6E (802.11ax), Bluetooth 5.3, USB Type-C 3.2 DisplayPort',
      'MDM Management': 'Samsung Knox Workspace & Microsoft Intune Managed Device',
    },
    rawOutputSnippet: `[CPU-Z Tablet Diagnostic Report - Samsung SM-X916B]
Device: Samsung Galaxy Tab S9 Ultra (kalama / gts9u)
Form Factor: Large Screen Tablet (Desktop Mode Capable)
Screen Resolution: 2960 x 1848 px (Display Density: 240 dpi, DeX Mode: 1080p Scale)
Android Version: 14 (API 34)
Board: kalama / Qualcomm Snapdragon 8 Gen 2
CPU Cores: 8 Cores (1x 3.36GHz X3 + 4x 2.8GHz A715/A710 + 3x 2.0GHz A510)
Total RAM: 12288 MB | Free RAM: 7420 MB
Internal Storage: 512 GB UFS 4.0 (Free: 412.8 GB)
Battery: 11200 mAh (Temp: 29.8 C, Health: Good)
External Peripherals: Samsung Book Cover Keyboard Connected (POGO Pin Active)
Stylus State: S-Pen Docked & Charged (Battery: 100%)`,
  },

  // ==========================================
  // RESOLUSI DESKTOP: 5. TABLET (HUAWEI)
  // ==========================================
  tablet_huawei: {
    platform: 'tablet_huawei',
    platformLabel: 'Tablet Huawei (MatePad Pro HarmonyOS)',
    formFactor: 'tablet',
    resolutionMode: 'desktop',
    toolName: 'Huawei Petal Diagnostics & HarmonyOS Device Center',
    modelName: 'HUAWEI MatePad Pro 13.2" (Model: PCE-W29)',
    osVersion: 'HarmonyOS 4.2.0 (Build 4.2.0.135 C00E130R1P2, Kernel: Harmony 5.10)',
    processor: 'HiSilicon Kirin 9000W (12-Core Architecture: Maleoon 910 GPU @ 750MHz)',
    memory: '16384 MB (16 GB) LPDDR5 High-Speed Bus RAM',
    graphics: 'Maleoon 910 MP4 (Huawei Super Device Graphics Engine, Vulkan)',
    storage: '512 GB UFS High-Speed Flash (Available: 438 GB)',
    display: '13.2" Flexible OLED (2880 x 1920 px, 144Hz, 1000 nits, 94% Screen-to-Body, 3:2)',
    batteryOrPower: '10,100 mAh Dual-Cell Li-Po (88W SuperCharge Wired, 0-100% in 40m)',
    serialOrImei: '8KXHW24190018 (SN: PCE-W29-ID)',
    additionalInfo: {
      'Tipe Form Factor': 'Tablet Flagship / Multi-Screen Collaboration',
      'Stylus & Keyboard': 'NearLink M-Pencil 3rd Gen (10,000+ Pressure Levels) + Magnetic Keyboard',
      'Ecosystem Link': 'Huawei Super Device Hub (Multi-Screen Collaboration Active)',
      'Audio Architecture': 'HUAWEI SOUND 6-Speaker Array with Spatial Audio & Smart Noise Cancellation',
      'Security Engine': 'In-Display Fingerprint + 3D ToF Facial Biometrics Engine',
    },
    rawOutputSnippet: `[HUAWEI HarmonyOS Device Inspection Report]
Model: HUAWEI MatePad Pro 13.2 (PCE-W29)
Platform: HarmonyOS 4.2.0 (Ark Engine Multi-Window 3.0)
Screen: 13.2" Flexible OLED 2880x1920 @ 144Hz
Processor: HiSilicon Kirin 9000W 12-Core
Memory: 16 GB LPDDR5
Storage: 512 GB (Free: 438.2 GB)
NearLink Status: Active (M-Pencil 3rd Gen connected, 0ms perceptible latency)
Power: Dual-Cell 10100 mAh (Health: 99%, Temp: 28.2 C)
Super Device Connection: Connected to Office Workstation Display
Network: Wi-Fi 6 Enhanced with Dual-Band Concurrent`,
  },

  // ==========================================
  // RESOLUSI DESKTOP: 6. TABLET (APPLE IPAD)
  // ==========================================
  tablet_ios: {
    platform: 'tablet_ios',
    platformLabel: 'Tablet Apple iPad (iPad Pro M4 iPadOS)',
    formFactor: 'tablet',
    resolutionMode: 'desktop',
    toolName: 'Apple iPadOS Diagnostics Mode & System Profiler Mobile',
    modelName: 'iPad Pro 13-inch (M4, Model A2925, Wi-Fi + 5G Cellular)',
    osVersion: 'iPadOS 18.1 (Build 22B83, Darwin 24.1.0, Apple Intelligence Active)',
    processor: 'Apple M4 (9 Cores: 3 Performance + 6 Efficiency, 10-Core GPU, 16-Core NPU 38 TOPS)',
    memory: '16 GB Unified Memory (120 GB/s Unified Memory Bandwidth)',
    graphics: 'Apple M4 10-Core GPU with Hardware Ray Tracing, Dynamic Caching, Metal 3',
    storage: '512 GB NVMe Internal Storage (Available: 420.5 GB)',
    display: '13.0" Ultra Retina XDR Tandem OLED (2752 x 2064 px @ 120Hz ProMotion, 1000 nits SDR/XDR)',
    batteryOrPower: '38.99 Wh Li-Polymer (Health: 99%, Cycle: 24, USB-C Thunderbolt 4 / USB4)',
    serialOrImei: 'DLXN904PL91 (IMEI: 359182049182014)',
    additionalInfo: {
      'Tipe Form Factor': 'Tablet Enterprise / Stage Manager Desktop Workspace',
      'Peripherals Attached': 'Magic Keyboard Aluminum Top Case + Apple Pencil Pro (Haptic Hover)',
      'Security Engine': 'Face ID TrueDepth Camera System & Secure Enclave Gen 4',
      'Thunderbolt Bus': 'Thunderbolt 4 / USB4 (up to 40 Gbps, External 6K Display Support)',
      'MDM Profile': 'PT Kantor Corporat - Automated Device Enrollment (Apple Business Manager)',
    },
    rawOutputSnippet: `[Apple iPadOS Diagnostic Dump - Model A2925]
Device: iPad Pro 13-inch (M4 Chip, Wi-Fi + Cellular)
OS: iPadOS 18.1 (Build 22B83)
Display: Ultra Retina XDR Tandem OLED (2752 x 2064, ProMotion 10-120Hz)
Stage Manager: Active (External Display 4K60 HDR connected)
Memory: 16 GB Unified RAM
Storage: 512 GB NVMe (Used: 91.5 GB, Free: 420.5 GB)
Battery Health: 99% (Cycle Count: 24, Max Capacity: 10320 mAh equivalent)
Apple Pencil Pro: Paired & Charging (100%, Barrel Roll & Squeeze Enabled)
Magic Keyboard: Attached via Smart Connector (Firmware v0402)`,
  },

  // ==========================================
  // RESOLUSI MOBILE: 1. SMARTPHONE (ANDROID)
  // ==========================================
  android: {
    platform: 'android',
    platformLabel: 'Smartphone Android (Samsung Galaxy CPU-Z)',
    formFactor: 'smartphone',
    resolutionMode: 'mobile',
    toolName: 'CPU-Z for Android v1.43 & AIDA64 Enterprise Mobile',
    modelName: 'Samsung Galaxy S24 / S23 (SM-S911B/DS)',
    osVersion: 'Android 14 (One UI 6.1, Kernel: 5.15.123-android14-11, Security Patch: Oct 2026)',
    processor: 'Qualcomm Snapdragon 8 Gen 2 for Galaxy (4nm TSMC, 8-Core up to 3.36 GHz)',
    memory: '8192 MB (8 GB) LPDDR5X @ 4200 MHz (Available: 3840 MB)',
    graphics: 'Qualcomm Adreno 740 @ 719 MHz (Vulkan 1.3, OpenGL ES 3.2, Hardware Ray Tracing)',
    storage: '256 GB UFS 4.0 Internal Flash (Used: 74.8 GB, Free: 181.2 GB)',
    display: 'Dynamic AMOLED 2X, 6.1" (1080 x 2340 px, 425 ppi), 120Hz LTPO, HDR10+, 1750 nits',
    batteryOrPower: '3900 mAh Li-Ion (Health: Good, Level: 84%, Temp: 31.4°C, Voltage: 4.14V, 25W Fast Charge)',
    serialOrImei: 'R5CW3098KLA (IMEI1: 358920194820194)',
    additionalInfo: {
      'Tipe Form Factor': 'Smartphone Mobile Android',
      'SoC Cores': '1x 3.36GHz Cortex-X3 + 2x 2.8GHz A715 + 2x 2.8GHz A710 + 3x 2.0GHz A510',
      'Architecture': 'ARM64-v8a (64-bit)',
      'Security Platform': 'Samsung Knox 3.10 (Knox Vault Active, TIMA 3.0 OK)',
      'Connectivity': '5G SA/NSA (Sub-6/mmWave), Wi-Fi 6E (802.11ax), BT 5.3, NFC, UWB',
      'MDM Status': 'Managed by Microsoft Intune (Corporate Owned Personally Enabled)',
    },
    rawOutputSnippet: `[CPU-Z System Dump - Android v1.43]
Device: Samsung SM-S911B (kalama / dm1q)
Manufacturer: samsung
Board: kalama
Hardware: qcom
Android Version: 14 (API 34)
Build ID: UP1A.231005.007.S911BXXU3CXE3
Java VM: ART 2.1.0
Kernel Architecture: aarch64
Kernel Version: 5.15.123-android14-11-g89fa091 (gcc version 14.0.1)

[SOC Information]
Processor: Qualcomm Snapdragon 8 Gen 2 (8 Cores)
Core 0: Cortex-X3 @ 3360 MHz
Core 1: Cortex-A715 @ 2800 MHz
Core 2: Cortex-A715 @ 2800 MHz
Core 3: Cortex-A710 @ 2800 MHz
Core 4: Cortex-A710 @ 2800 MHz
Core 5: Cortex-A510 @ 2000 MHz
Core 6: Cortex-A510 @ 2000 MHz
Core 7: Cortex-A510 @ 2000 MHz
GPU Renderer: Adreno (TM) 740
Scaling Governor: schedutil

[Thermal & Sensors]
Battery Temp: 31.4 C
CPU Package Temp: 38.2 C
Battery Health: Good (84%)
Sensors Active: Accel, Gyro, Mag, Barometer, Proximity, Light`,
  },

  // ==========================================
  // RESOLUSI MOBILE: 2. SMARTPHONE (HUAWEI)
  // ==========================================
  huawei: {
    platform: 'huawei',
    platformLabel: 'Smartphone Huawei (Pura / Mate HarmonyOS)',
    formFactor: 'smartphone',
    resolutionMode: 'mobile',
    toolName: 'Huawei Petal Diagnostics & AIDA64 HarmonyOS Mobile',
    modelName: 'HUAWEI Pura 70 Ultra / Mate 60 Pro (Model: HBP-AL00)',
    osVersion: 'HarmonyOS 4.2.0 (Build 4.2.0.152, Ark Engine, EMUI Core Kernel)',
    processor: 'HiSilicon Kirin 9010 (12-Core Taishan Architecture: 2x 2.3GHz + 6x 2.18GHz + 4x 1.55GHz)',
    memory: '16384 MB (16 GB) LPDDR5X High-Bandwidth RAM',
    graphics: 'Maleoon 910 MP4 GPU @ 750MHz (Huawei XMAGE & Ark Engine)',
    storage: '512 GB UFS 4.0 Internal Flash (Free: 395.4 GB, NM Card Supported)',
    display: '6.8" LTPO OLED (2844 x 1260 px, 1-120Hz Adaptive, 2500 nits Peak, Kunlun Glass 2)',
    batteryOrPower: '5200 mAh Li-Po (Health: 98%, 100W Wired SuperCharge, 80W Wireless, 20W Reverse)',
    serialOrImei: 'HWP70-9920148 (IMEI1: 869102948201948)',
    additionalInfo: {
      'Tipe Form Factor': 'Smartphone Mobile Huawei / HarmonyOS',
      'Optical Module': '1-inch Retractable Pop-up Ultra Lighting Camera with Sensor-Shift OIS',
      'Satellite Communication': 'Beidou Satellite Messaging & Tiantong Satellite Calling Active',
      'Biometric Security': 'Ultra-Fast Optical In-Display Fingerprint + 3D Facial Recognition Engine',
      'MDM Support': 'Huawei Enterprise Device Management (EDM Engine v4.2)',
    },
    rawOutputSnippet: `[HUAWEI HarmonyOS Petal Diagnostics Dump]
Device Model: HUAWEI Pura 70 Ultra (HBP-AL00)
OS Version: HarmonyOS 4.2.0 (Ark Compiler 3.2.0)
Processor: HiSilicon Kirin 9010 12-Core
GPU: Maleoon 910 MP4
Total RAM: 16 GB | Free: 9.8 GB
Internal Storage: 512 GB (Free: 395.4 GB)
Display: 6.8" 2844x1260 LTPO OLED @ 120Hz (Kunlun Glass 2)
Battery: 5200 mAh (Temp: 29.5 C, Status: Healthy 98%)
Charging Mode: 100W HUAWEI SuperCharge Capable
Satellite Connectivity: Standby Ready
Security Patch: October 2026 Stable`,
  },

  // ==========================================
  // RESOLUSI MOBILE: 3. SMARTPHONE (IPHONE)
  // ==========================================
  iphone: {
    platform: 'iphone',
    platformLabel: 'Smartphone Apple iPhone (iOS Diagnostics)',
    formFactor: 'smartphone',
    resolutionMode: 'mobile',
    toolName: 'Apple iOS Diagnostic Mode & System Profiler (MobileDevice)',
    modelName: 'iPhone 15 Pro Max (Model A3106, Global Dual eSIM)',
    osVersion: 'iOS 18.1 (Build 22B83, Darwin Kernel 24.1.0)',
    processor: 'Apple A17 Pro (3nm TSMC, 6 Cores: 2 Performance @ 3.78GHz + 4 Efficiency @ 2.11GHz)',
    memory: '8192 MB (8 GB) LPDDR5 Unified Mobile Memory',
    graphics: 'Apple A17 Pro 6-Core GPU with Hardware Ray Tracing & MetalFX Upscaling',
    storage: '256 GB NVMe Internal Flash (Available: 154.2 GB)',
    display: 'Super Retina XDR OLED 6.7" (2796 x 1290 px at 460 ppi), ProMotion 120Hz, Dynamic Island, Always-On',
    batteryOrPower: '4422 mAh Li-Ion (Maximum Capacity: 95%, Cycle Count: 148, USB-C 20W PD, MagSafe 15W)',
    serialOrImei: 'F2LXK904PLMN (IMEI: 359102948201948)',
    additionalInfo: {
      'Tipe Form Factor': 'Smartphone Mobile Apple iPhone',
      'Neural Engine': '16-Core Neural Engine (35 Trillion Ops/sec) for Apple Intelligence',
      'Modem': 'Qualcomm Snapdragon X70 5G Baseband (Firmware 3.06.01)',
      'Security Chip': 'Apple Secure Enclave A17, Face ID Biometrics Verified',
      'Connectors': 'USB-C 3.2 Gen 2 (up to 10 Gbps) with DisplayPort 4K60 HDR',
      'Supervision / MDM': 'Supervised by PT Kantor Corporat via Apple Configurator Profile',
    },
    rawOutputSnippet: `[Apple iOS Device Diagnostics - Report ID #IOS-9941]
Device Name: iPhone Rian (FinOps)
Product Type: iPhone16,2
Marketing Name: iPhone 15 Pro Max
Model Number: MU773ZP/A
Baseband Version: 3.06.01-14
Bluetooth Address: F0:18:98:4B:2E:10
Wi-Fi Address: F0:18:98:4B:2E:11
Ethernet MAC: Not applicable
Hardware Platform: t8130
Device Enclosure Color: Natural Titanium

[Battery Status & Diagnostics]
Gas Gauge Status: OK
Design Capacity: 4422 mAh
Nominal Charge Capacity: 4200 mAh
Cycle Count: 148
Battery Health State: 95% (Peak Performance Capability)
Temperature: 28.5 C
Charging Voltage: 5.02V (USB-PD Disconnected)

[Security & Enrollment]
Activation State: Activated
Passcode Status: Set & Compliant (6-digits alphanumeric)
MDM Server: https://freshtouch.kantor.co.id/enrollment
Management Status: Managed by IT Helpdesk (Profile: IT-CORP-SEC-2026)`,
  },

  // ==========================================
  // PERANGKAT BERSAMA / FASILITAS KANTOR
  // ==========================================
  other: {
    platform: 'other',
    platformLabel: 'Perangkat Fasilitas Kantor / Perangkat Bersama',
    formFactor: 'other',
    resolutionMode: 'desktop',
    toolName: 'SNMP Network Probe & Hardware Profile (Perangkat Bersama / Eksternal)',
    modelName: 'Fasilitas Kantor / Perangkat Bersama (Proyektor, Printer, Display TV, PC Lab)',
    osVersion: 'Embedded Firmware / Managed Network Device OS v4.2.1',
    processor: 'ARM Cortex Embedded SoC / Dual-Core Microcontroller 1.5GHz',
    memory: '2048 MB Embedded RAM / High-Speed Buffer',
    graphics: 'Dedicated HDMI / DisplayPort / Miracast Digital Video Interface',
    storage: '32 GB eMMC Internal Flash Storage / Configuration ROM',
    display: 'Output Video Digital Ruang Rapat / Display Eksternal 4K UHD',
    batteryOrPower: 'Direct AC Power Line 220V 50Hz (Fasilitas Kantor)',
    serialOrImei: 'SHARED-FASILITAS-01 (Asset Tag: FASILITAS-KANTOR)',
    additionalInfo: {
      'Tipe Kepemilikan': 'Perangkat Lain / Fasilitas Bersama Kantor (Bukan Laptop Pribadi)',
      'Konektivitas': 'Gigabit LAN (RJ-45) / Wi-Fi Enterprise 5GHz WPA3',
      'Lokasi Penempatan': 'Ruang Rapat / Area Fasilitas Kantor / Meja Bersama',
      'Status Manajemen': 'Centralized IT Facilities Asset Pool (SNMP v3 Monitored)',
    },
    rawOutputSnippet: `[SHARED ASSET & NETWORK TELEMETRY PROBE]
Target Unit: Fasilitas Kantor / Perangkat Bersama (Bukan Laptop Pribadi Pelapor)
Management Pool: IT-SHARED-FACILITIES-2026
IP Address: 10.24.112.88 (VLAN-FACILITIES)
MAC Address: 74:83:C2:19:FA:4B
SNMP Status: Responding (v3 Authenticated)
Firmware: v4.2.1-corporate-stable
Hardware Health: S.M.A.R.T / Self-Test OK
Temperature: 36.2 C (Normal Operation)
Note: Unit ini digunakan bersama dan dikelola terpusat oleh IT Infrastructure.`,
  },
};

/**
 * Mendeteksi mode resolusi tampilan saat ini (Desktop vs Mobile)
 * Breakpoint standar: lebar >= 768px dikategorikan sebagai resolusi Desktop / Tablet / Laptop
 * Lebar < 768px dikategorikan sebagai resolusi Mobile Smartphone
 */
export function detectDeviceResolutionMode(viewportWidth?: number): DeviceResolutionMode {
  const width =
    typeof viewportWidth === 'number'
      ? viewportWidth
      : typeof window !== 'undefined'
      ? window.innerWidth
      : 1280;
  return width >= 768 ? 'desktop' : 'mobile';
}

export interface ClientDeviceDetectionResult {
  resolutionMode: DeviceResolutionMode;
  viewportWidth: number;
  viewportHeight: number;
  recommendedPlatform: DevicePlatform;
  recommendedDeviceName: string;
  recommendedFormFactor: DeviceFormFactor;
  resolutionLabel: string;
  possibilities: {
    title: string;
    description: string;
    platforms: DevicePlatform[];
  }[];
}

/**
 * Mendeteksi spesifikasi perangkat secara otomatis berdasarkan resolusi layar (Desktop vs Mobile)
 * dan browser client user agent.
 */
export function detectClientDeviceEnvironment(overrideWidth?: number): ClientDeviceDetectionResult {
  const isBrowser = typeof window !== 'undefined';
  const width = typeof overrideWidth === 'number' ? overrideWidth : isBrowser ? window.innerWidth : 1280;
  const height = isBrowser ? window.innerHeight : 800;
  const resolutionMode = detectDeviceResolutionMode(width);
  const userAgent = isBrowser ? navigator.userAgent : '';

  if (resolutionMode === 'desktop') {
    // RESOLUSI DESKTOP: Kemungkinan perangkat adalah:
    // 1. PC (Windows / Linux / MacOS)
    // 2. Laptop (Windows / Linux / MacOS)
    // 3. Tablet (Android / Huawei / iOS)
    let recommendedPlatform: DevicePlatform = 'windows';
    let recommendedDeviceName = 'Lenovo ThinkPad T14s (Windows 11)';
    let recommendedFormFactor: DeviceFormFactor = 'laptop';

    if (/iPad/i.test(userAgent)) {
      recommendedPlatform = 'tablet_ios';
      recommendedDeviceName = 'iPad Pro 13" M4 (iPadOS)';
      recommendedFormFactor = 'tablet';
    } else if (/Huawei/i.test(userAgent) || /HarmonyOS/i.test(userAgent)) {
      recommendedPlatform = 'tablet_huawei';
      recommendedDeviceName = 'HUAWEI MatePad Pro 13.2" (HarmonyOS)';
      recommendedFormFactor = 'tablet';
    } else if (/Android/i.test(userAgent)) {
      recommendedPlatform = 'tablet_android';
      recommendedDeviceName = 'Samsung Galaxy Tab S9 Ultra (Android DeX)';
      recommendedFormFactor = 'tablet';
    } else if (/Macintosh|Mac OS X/i.test(userAgent)) {
      recommendedPlatform = 'mac';
      recommendedDeviceName = 'MacBook Pro 14" M3 Pro (macOS)';
      recommendedFormFactor = 'laptop';
    } else if (/Linux/i.test(userAgent) && !/Android/i.test(userAgent)) {
      recommendedPlatform = 'linux';
      recommendedDeviceName = 'Dell Precision 3660 Workstation (Ubuntu Linux)';
      recommendedFormFactor = 'pc';
    } else {
      recommendedPlatform = 'windows';
      recommendedDeviceName = 'Lenovo ThinkPad T14s Gen 4 (Windows 11)';
      recommendedFormFactor = 'laptop';
    }

    return {
      resolutionMode: 'desktop',
      viewportWidth: width,
      viewportHeight: height,
      recommendedPlatform,
      recommendedDeviceName,
      recommendedFormFactor,
      resolutionLabel: `Resolusi Desktop (${width} × ${height} px)`,
      possibilities: [
        {
          title: 'PC Workstation (Desktop)',
          description: 'Windows PC (DxDiag), Linux Tower (Neofetch), atau Mac Desktop',
          platforms: ['windows', 'linux', 'mac'],
        },
        {
          title: 'Laptop Enterprise',
          description: 'Windows Laptop (ThinkPad), MacBook Pro (M3), atau Linux Laptop',
          platforms: ['windows', 'mac', 'linux'],
        },
        {
          title: 'Tablet Productivity',
          description: 'Tablet Android (Galaxy Tab), Tablet Huawei (MatePad), atau iPad Pro (iOS)',
          platforms: ['tablet_android', 'tablet_huawei', 'tablet_ios'],
        },
      ],
    };
  } else {
    // RESOLUSI MOBILE: Kemungkinan perangkat adalah:
    // 1. Smartphone Android (Samsung / Xiaomi / Pixel)
    // 2. Smartphone Huawei (HarmonyOS / Pura / Mate)
    // 3. Smartphone Apple iPhone (iOS)
    let recommendedPlatform: DevicePlatform = 'android';
    let recommendedDeviceName = 'Samsung Galaxy S23 (Android 14)';
    const recommendedFormFactor: DeviceFormFactor = 'smartphone';

    if (/iPhone/i.test(userAgent)) {
      recommendedPlatform = 'iphone';
      recommendedDeviceName = 'iPhone 15 Pro Max (iOS 18)';
    } else if (/Huawei/i.test(userAgent) || /HarmonyOS/i.test(userAgent) || /HBP-/i.test(userAgent)) {
      recommendedPlatform = 'huawei';
      recommendedDeviceName = 'HUAWEI Pura 70 Ultra (HarmonyOS)';
    } else {
      recommendedPlatform = 'android';
      recommendedDeviceName = 'Samsung Galaxy S23 (Android 14)';
    }

    return {
      resolutionMode: 'mobile',
      viewportWidth: width,
      viewportHeight: height,
      recommendedPlatform,
      recommendedDeviceName,
      recommendedFormFactor,
      resolutionLabel: `Resolusi Mobile (${width} × ${height} px)`,
      possibilities: [
        {
          title: 'Smartphone Android',
          description: 'Samsung Galaxy, Xiaomi, Pixel (CPU-Z / AIDA64)',
          platforms: ['android'],
        },
        {
          title: 'Smartphone Huawei',
          description: 'Huawei Pura 70 / Mate 60 (HarmonyOS / Petal Diagnostics)',
          platforms: ['huawei'],
        },
        {
          title: 'Smartphone Apple iPhone',
          description: 'Apple iPhone 15 Pro Max (iOS Diagnostic Mode)',
          platforms: ['iphone'],
        },
      ],
    };
  }
}

/**
 * Mendeteksi platform perangkat berdasarkan nama perangkat atau resolusi tampilan
 */
export function detectDevicePlatform(
  deviceName: string,
  forcedResolution?: DeviceResolutionMode
): DevicePlatform {
  const lower = deviceName.toLowerCase();

  // 1. Perangkat Fasilitas Bersama / Eksternal (Presentasi & Jaringan)
  if (
    lower.includes('proyektor') ||
    lower.includes('projector') ||
    lower.includes('tv') ||
    lower.includes('televisi') ||
    lower.includes('display') ||
    lower.includes('printer') ||
    lower.includes('router') ||
    lower.includes('switch') ||
    lower.includes('fasilitas') ||
    lower.includes('bersama') ||
    lower.includes('perangkat lain') ||
    lower.includes('cctv')
  ) {
    return 'other';
  }

  // 2. Tablet Spesifik
  if (lower.includes('matepad') || (lower.includes('huawei') && lower.includes('tablet'))) {
    return 'tablet_huawei';
  }
  if (lower.includes('ipad') || (lower.includes('tablet') && (lower.includes('ios') || lower.includes('apple')))) {
    return 'tablet_ios';
  }
  if (lower.includes('tab') && (lower.includes('galaxy') || lower.includes('samsung') || lower.includes('android'))) {
    return 'tablet_android';
  }

  // 3. Smartphone Huawei vs Smartphone Android vs iPhone
  if (lower.includes('huawei') || lower.includes('pura') || lower.includes('harmony') || lower.includes('mate 60')) {
    return 'huawei';
  }
  if (lower.includes('iphone') || lower.includes('ios')) {
    return 'iphone';
  }
  if (
    lower.includes('android') ||
    lower.includes('samsung') ||
    lower.includes('pixel') ||
    lower.includes('xiaomi') ||
    lower.includes('smartphone') ||
    lower.includes('hp')
  ) {
    return 'android';
  }

  // 4. PC / Laptop Mac & Linux
  if (lower.includes('mac') || lower.includes('macbook') || lower.includes('apple mac') || lower.includes('osx') || lower.includes('macos')) {
    return 'mac';
  }
  if (lower.includes('linux') || lower.includes('ubuntu') || lower.includes('debian') || lower.includes('server')) {
    return 'linux';
  }

  // 5. Fallback berdasarkan resolusi tampilan aktif
  const currentMode = forcedResolution || detectDeviceResolutionMode();
  if (currentMode === 'mobile') {
    return 'android';
  }

  // Default to windows laptop/PC (DxDiag)
  return 'windows';
}

/**
 * Mengambil objek spesifikasi hardware lengkap berdasarkan nama perangkat atau preset platform
 */
export function getDeviceSpecification(
  deviceNameOrPlatform: string,
  customAssetTag?: string,
  forcedResolution?: DeviceResolutionMode
): DeviceSpecification {
  const lower = deviceNameOrPlatform.toLowerCase();

  // 1. Preset Spesifik untuk Televisi Ruang Rapat / Smart TV Presentasi
  if (lower.includes('tv') || lower.includes('televisi')) {
    const base = PLATFORM_SPECS_PRESETS.other;
    return {
      ...base,
      platform: 'other',
      platformLabel: 'Smart TV / Display Ruang Rapat & Presentasi',
      modelName: 'Samsung / LG Commercial Smart TV 75" 4K UHD (Display Presentasi Ruang Rapat)',
      toolName: 'Smart TV Telemetry & Tizen/webOS Display Manager v5.4',
      osVersion: 'Enterprise Smart TV OS (Tizen / webOS Signage Platform v6.5)',
      processor: 'Quad-Core Crystal Video Engine & SoC Processor 1.8GHz',
      memory: '3 GB High-Speed DDR4 Frame Buffer Memory',
      graphics: 'Integrated Digital Video Processor (HDMI 2.1 eARC / HDCP 2.3 Compliant)',
      storage: '16 GB eMMC Solid State Storage (Wireless Presentation Firmware)',
      display: '75" Ultra HD 4K (3840 x 2160 @ 60Hz), HDR10+, Wireless Cast & AirPlay 2',
      serialOrImei: `TV-DISP-75-0842 (Asset Tag: ${customAssetTag || 'ITL-TV-2023-072'})`,
      additionalInfo: {
        'Kategori Fasilitas': 'Televisi Ruang Rapat / Layar Display Presentasi Bersama',
        'Fungsi Utama': 'Sarana Presentasi Rapat, Screen Mirroring & Video Conference',
        'Port Masukan Fisik': '3x HDMI 2.1 (eARC), 2x USB 2.0, 1x RJ-45 Gigabit LAN',
        'Konektivitas Nirkabel': 'Wi-Fi 5 (802.11ac) Dual-Band + Bluetooth 5.2 + Miracast / AirPlay',
        'Lokasi Penempatan': 'Ruang Rapat Utama & Ruang Presentasi Karyawan Lt. 2',
        'Status Protokol': 'Active CEC / EDID Handshake Verified',
      },
      rawOutputSnippet: `[SMART TV DISPLAY TELEMETRY PROBE]
Device: Samsung Commercial Display 75" 4K UHD
Asset Tag: ${customAssetTag || 'ITL-TV-2023-072'}
Location: Ruang Rapat Presentasi Utama (Lt. 2)
Input Source: HDMI 1 (Primary Meeting Cable) / Wireless Cast Standby
Resolution: 3840x2160 @ 60Hz Native
Panel Status: Healthy • Backlight 100% OK • Zero Dead Pixel
Audio Output: Integrated Stereo Speaker 20W Dolby Audio OK
EDID Handshake: Responding (1080p / 4K Auto-Negotiation Ready)`,
    };
  }

  // 2. Preset Spesifik untuk Proyektor Ruang Rapat
  if (lower.includes('proyektor') || lower.includes('projector')) {
    const base = PLATFORM_SPECS_PRESETS.other;
    return {
      ...base,
      platform: 'other',
      platformLabel: 'Proyektor Presentasi Ruang Rapat / Aula Pertemuan',
      modelName: 'Epson / BenQ Laser Projector WUXGA (5,000 ANSI Lumens, 3LCD System)',
      toolName: 'Projector Optical Diagnostics & PJLink Network Utility v3.2',
      osVersion: 'Embedded Laser Engine Controller Firmware v2.10',
      processor: 'PixelWorks Video Processor & Dual-Core Microcontroller 1.5GHz',
      memory: '2 GB DDR3 Frame Buffer & Scaling Memory',
      graphics: '3LCD Optical Prism Engine (Dual HDMI 2.0 / VGA / HDBaseT)',
      storage: '8 GB Flash Memory (Firmware & Network Presentation Storage)',
      display: 'WUXGA Native (1920 x 1200), 5,000 ANSI Lumens, Kontras 2,500,000:1',
      serialOrImei: `PRJ-LASER-5K-019 (Asset Tag: ${customAssetTag || 'ITL-PRJ-2023-019'})`,
      additionalInfo: {
        'Kategori Fasilitas': 'Proyektor Ruang Rapat & Presentasi Karyawan',
        'Fungsi Utama': 'Sarana Proyeksi Materi Rapat, Presentasi Klien & Townhall',
        'Sumber Cahaya': 'Solid-State Laser Diode (Umur Pakai: 20,000 Jam, Terpakai: 1,420 Jam)',
        'Port Masukan Fisik': '2x HDMI (HDCP 2.2), 1x VGA D-Sub 15-pin, 1x Audio In 3.5mm',
        'Konektivitas Nirkabel': 'Wi-Fi Screen Projection / Miracast Dongle Certified',
        'Lokasi Penempatan': 'Ceiling Bracket - Ruang Rapat Serbaguna Lt. 1 & Lt. 3',
        'Status Pendingin': 'Dual Exhaust Blower (Filter Udara Bersih, Temp: 34.5°C)',
      },
      rawOutputSnippet: `[LASER PROJECTOR TELEMETRY PROBE]
Device: Epson WUXGA 3LCD Laser Projector (5,000 Lumens)
Asset Tag: ${customAssetTag || 'ITL-PRJ-2023-019'}
Location: Ruang Rapat Serbaguna (Ceiling Mount)
Laser Diode Hours: 1,420 Hours (Remaining Life: 18,580 Hours / 92.9%)
Internal Temp: 34.5 C (Normal Operating Range)
Fan Blower RPM: 2,100 RPM (Low Noise Eco-Mode Active)
Signal Input: HDMI 1 Active • Sync Detected (1920x1080 @ 60Hz)
Lens Keystone: Auto Vertical +/-30 deg, Horizontal Manual OK`,
    };
  }

  // 3. Preset Spesifik untuk Printer Jaringan
  if (lower.includes('printer')) {
    const base = PLATFORM_SPECS_PRESETS.other;
    return {
      ...base,
      platform: 'other',
      platformLabel: 'Printer Jaringan Kantor (Multi-Function Printer)',
      modelName: 'Canon / HP LaserJet Enterprise MFP M630 (Network Multi-Function Printer)',
      toolName: 'HP Web Jetadmin & SNMP Embedded Print Diagnostics',
      osVersion: 'HP FutureSmart Firmware v5.6 / Canon UFR II Controller',
      processor: 'ARM Dual-Core 1.2GHz Embedded Print Processor',
      memory: '1536 MB (1.5 GB) High-Capacity Print Buffer Memory',
      graphics: '8.0" Color Graphic Touchscreen Control Panel',
      storage: '320 GB HP High-Performance Secure Hard Disk (AES-256 Encrypted)',
      display: '8.0" SVGA Color Touchscreen (800 x 600)',
      serialOrImei: `PRN-ENT-M630-99 (Asset Tag: ${customAssetTag || 'ITL-PRN-2023-44102'})`,
      additionalInfo: {
        'Kategori Fasilitas': 'Printer Jaringan Kantor Bersama (MFP)',
        'Fasilitas': 'Print, Copy, Scan to Email/SMB, Secure PIN Printing',
        'Konektivitas Jaringan': 'Gigabit Ethernet (10/100/1000Base-TX) Static IP',
        'Status Toner': 'Black Toner Cartridge 68% Remaining (Good)',
        'Paper Tray 2': 'Letter / A4 Plain 80g (Ready, 420 Sheets)',
      },
      rawOutputSnippet: `[NETWORK PRINTER TELEMETRY PROBE]
Device: HP LaserJet Enterprise MFP M630
Asset Tag: ${customAssetTag || 'ITL-PRN-2023-44102'}
Network Status: Online (10.24.112.45 / VLAN-OFFICE-PRINTERS)
Total Page Count: 142,890 Pages (Maintenance Kit OK)
Toner Level: 68% • Drum Unit: 82% Health
Paper Trays: Tray 1 (Empty), Tray 2 (A4 85% Full)
Paper Path Sensors: All Clear • Zero Paper Jam detected`,
    };
  }

  // 4. Preset Spesifik untuk Router & Switch Jaringan
  if (lower.includes('router') || lower.includes('switch')) {
    const base = PLATFORM_SPECS_PRESETS.other;
    return {
      ...base,
      platform: 'other',
      platformLabel: 'Router Gateway & Core Switch Jaringan',
      modelName: 'Cisco Catalyst 9300-48P / MikroTik CCR2004 Core Switch & Router Gateway',
      toolName: 'Cisco DNA Center & Cisco IOS-XE Telemetry / MikroTik WinBox',
      osVersion: 'Cisco IOS-XE Cupertino 17.9.4a / RouterOS v7.14',
      processor: 'x86 Quad-Core 2.4GHz Management Processor',
      memory: '16 GB DDR4 System & Routing Table Memory',
      graphics: 'Console Port RJ-45 & USB Type-C Management Interface',
      storage: '16 GB Onboard Flash Memory (Dual Boot IOS-XE Image)',
      display: 'Multi-port LED Activity & Stack Status Panel',
      serialOrImei: `SW-CAT9300-48P-01 (Asset Tag: ${customAssetTag || 'ITL-NET-2023-11029'})`,
      additionalInfo: {
        'Kategori Fasilitas': 'Infrastruktur Jaringan & Gateway Gedung',
        'Port Capacity': '48x 10/100/1000 PoE+ Ports, 4x 10G SFP+ Uplink',
        'PoE Power Budget': '715W Dual Redundant Power Supply',
        'Uptime': '142 Hari, 6 Jam, 18 Menit (Zero Reload)',
        'VLAN Active': 'VLAN 10 (Data), VLAN 20 (Voice), VLAN 30 (Guest), VLAN 40 (Server)',
      },
      rawOutputSnippet: `[CORE SWITCH & ROUTER TELEMETRY PROBE]
Device: Cisco Catalyst 9300-48P Core Access Switch
Asset Tag: ${customAssetTag || 'ITL-NET-2023-11029'}
Uptime: 142 days, 6 hours, 18 minutes
CPU Utilization: 14% (5-min average) • Memory: 32% used
Power Supply: Dual PSU Redundant (Active/Active OK)
Temperature: Core Temp 38 C (Within Green Threshold)
Active Ports: 38/48 Ports Link UP (Gigabit Full-Duplex)`,
    };
  }

  // Cek apakah langsung string key preset
  if (deviceNameOrPlatform in PLATFORM_SPECS_PRESETS) {
    const preset = PLATFORM_SPECS_PRESETS[deviceNameOrPlatform as DevicePlatform];
    if (!customAssetTag) return preset;
    return {
      ...preset,
      serialOrImei: `${preset.serialOrImei.split('(')[0].trim()} (Asset Tag: ${customAssetTag})`,
    };
  }

  const platform = detectDevicePlatform(deviceNameOrPlatform, forcedResolution);
  const preset = PLATFORM_SPECS_PRESETS[platform] || PLATFORM_SPECS_PRESETS.windows;

  if (!customAssetTag) return preset;

  return {
    ...preset,
    serialOrImei: `${preset.serialOrImei.split('(')[0].trim()} (Asset Tag: ${customAssetTag})`,
  };
}

export interface FormFactorOption {
  formFactor: 'laptop' | 'pc' | 'smartphone' | 'tablet';
  label: string;
  icon: string;
  badge: string;
  defaultPlatform: DevicePlatform;
  defaultAssetTag: string;
  platforms: {
    platform: DevicePlatform;
    label: string;
    osLabel: string;
    modelName: string;
    icon: string;
  }[];
}

export const FORM_FACTOR_OPTIONS: Record<'laptop' | 'pc' | 'smartphone' | 'tablet', FormFactorOption> = {
  laptop: {
    formFactor: 'laptop',
    label: 'Laptop Enterprise',
    icon: 'laptop_windows',
    badge: 'Mobile Workstation',
    defaultPlatform: 'windows',
    defaultAssetTag: 'ITL-NBK-2023-88204',
    platforms: [
      {
        platform: 'windows',
        label: 'Windows 11 Enterprise (Lenovo ThinkPad)',
        osLabel: 'Windows 11 Enterprise 64-bit (DxDiag)',
        modelName: 'Lenovo ThinkPad T14s Gen 4 (Windows 11)',
        icon: 'laptop_windows',
      },
      {
        platform: 'mac',
        label: 'macOS Sonoma (MacBook Pro 14" M3)',
        osLabel: 'macOS Sonoma 14.5 (Apple System Info)',
        modelName: 'MacBook Pro 14" M3 Pro (macOS)',
        icon: 'laptop_mac',
      },
      {
        platform: 'linux',
        label: 'Ubuntu Linux 24.04 LTS (ThinkPad Linux)',
        osLabel: 'Ubuntu Linux 24.04 (Neofetch)',
        modelName: 'ThinkPad T14s Linux Edition (Ubuntu 24.04)',
        icon: 'terminal',
      },
    ],
  },
  pc: {
    formFactor: 'pc',
    label: 'PC Workstation (Desktop)',
    icon: 'desktop_windows',
    badge: 'Fixed Tower / Workstation',
    defaultPlatform: 'linux',
    defaultAssetTag: 'ITL-WKS-2023-99104',
    platforms: [
      {
        platform: 'linux',
        label: 'Ubuntu Linux 24.04 (Dell Precision Tower)',
        osLabel: 'Ubuntu 24.04.1 LTS x86_64 (Neofetch)',
        modelName: 'Dell Precision 3660 Workstation (Ubuntu Linux)',
        icon: 'terminal',
      },
      {
        platform: 'windows',
        label: 'Windows 11 Pro (Precision Workstation)',
        osLabel: 'Windows 11 Enterprise Workstation (DxDiag)',
        modelName: 'Dell Precision 3660 Tower (Windows 11)',
        icon: 'desktop_windows',
      },
      {
        platform: 'mac',
        label: 'Apple Mac Studio / Mini Workstation',
        osLabel: 'macOS Sonoma 14.5 (Apple Silicon)',
        modelName: 'Apple Mac Studio M2 Max (macOS)',
        icon: 'desktop_windows',
      },
    ],
  },
  smartphone: {
    formFactor: 'smartphone',
    label: 'Handphone (Smartphone)',
    icon: 'phone_android',
    badge: 'Cellular Mobile Device',
    defaultPlatform: 'android',
    defaultAssetTag: 'ITL-MOB-2023-77102',
    platforms: [
      {
        platform: 'android',
        label: 'Android 14 (Samsung Galaxy S23)',
        osLabel: 'Android 14 One UI 6.1 (CPU-Z)',
        modelName: 'Samsung Galaxy S23 (Android 14)',
        icon: 'phone_android',
      },
      {
        platform: 'iphone',
        label: 'Apple iOS 18 (iPhone 15 Pro Max)',
        osLabel: 'iOS 18.1 (Apple Diagnostics)',
        modelName: 'iPhone 15 Pro Max (iOS 18)',
        icon: 'phone_iphone',
      },
      {
        platform: 'huawei',
        label: 'HarmonyOS 4.2 (Huawei Pura 70)',
        osLabel: 'HarmonyOS 4.2.0 (Petal Diagnostics)',
        modelName: 'HUAWEI Pura 70 Ultra (HarmonyOS)',
        icon: 'phone_android',
      },
    ],
  },
  tablet: {
    formFactor: 'tablet',
    label: 'Tablet Productivity',
    icon: 'tablet_android',
    badge: 'Touch & Stylus Slate',
    defaultPlatform: 'tablet_ios',
    defaultAssetTag: 'ITL-TAB-2023-66103',
    platforms: [
      {
        platform: 'tablet_ios',
        label: 'Apple iPad Pro (iPadOS 18)',
        osLabel: 'iPadOS 18.1 (iPadOS Diagnostics)',
        modelName: 'iPad Pro 13" M4 (iPadOS)',
        icon: 'tablet',
      },
      {
        platform: 'tablet_android',
        label: 'Samsung Galaxy Tab (Android DeX)',
        osLabel: 'Android 14 DeX (CPU-Z Tablet)',
        modelName: 'Samsung Galaxy Tab S9 Ultra (Android DeX)',
        icon: 'tablet_android',
      },
      {
        platform: 'tablet_huawei',
        label: 'Huawei MatePad Pro (HarmonyOS)',
        osLabel: 'HarmonyOS 4.2.0 Tablet (Petal Diagnostics)',
        modelName: 'HUAWEI MatePad Pro 13.2" (HarmonyOS)',
        icon: 'tablet_mac',
      },
    ],
  },
};

/**
 * Ekstraksi Serial Number atau IMEI hardware secara presisi dari objek DeviceSpecification
 */
export function extractHardwareSerialOrImei(spec: DeviceSpecification): {
  displayString: string;
  serialNumber: string;
  imei?: string;
  isCellular: boolean;
} {
  const raw = spec.serialOrImei || '';
  const imeiMatch = raw.match(/IMEI(?:\d+)?:?\s*([0-9\/\s]+)/i);
  const foundImei = imeiMatch ? imeiMatch[1].trim() : undefined;

  let foundSn = '';
  const firstToken = raw.split('(')[0].trim();
  if (firstToken.startsWith('S/N:') || firstToken.startsWith('SN:')) {
    foundSn = firstToken.replace(/^(?:S\/N|SN):\s*/, '').trim();
  } else {
    foundSn = firstToken;
  }

  const isCellular =
    !!foundImei ||
    spec.formFactor === 'smartphone' ||
    spec.platform === 'android' ||
    spec.platform === 'iphone' ||
    spec.platform === 'huawei';

  if (foundImei && foundSn) {
    return {
      displayString: `IMEI: ${foundImei} • S/N: ${foundSn}`,
      serialNumber: foundSn,
      imei: foundImei,
      isCellular: true,
    };
  }

  if (foundImei) {
    return {
      displayString: `IMEI: ${foundImei}`,
      serialNumber: foundImei,
      imei: foundImei,
      isCellular: true,
    };
  }

  return {
    displayString: `S/N: ${foundSn || 'AUTODETECT-HW-SN'}`,
    serialNumber: foundSn || 'AUTODETECT-HW-SN',
    isCellular,
  };
}

