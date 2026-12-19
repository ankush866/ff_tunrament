import { useEffect, useState } from 'react';

export type DevicePlatform = 'ios' | 'android' | 'desktop';
export type DeviceLayout = 'mobile' | 'tablet' | 'desktop';

export interface DeviceInfo {
  platform: DevicePlatform;
  layout: DeviceLayout;
  isIOS: boolean;
  isAndroid: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isStandalone: boolean;
  width: number;
}

export function detectDevicePlatform(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const navPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || '';

  const isAndroid = /Android/i.test(ua) || /Android/i.test(navPlatform);
  if (isAndroid) return 'android';

  const isIOSUA = /iPhone|iPad|iPod/i.test(ua) || /iPhone|iPad|iPod/i.test(navPlatform);
  const isIPadOS = /Macintosh/i.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
  if (isIOSUA || isIPadOS) return 'ios';

  return 'desktop';
}

export function detectDeviceLayout(width?: number): DeviceLayout {
  const w = width ?? (typeof window !== 'undefined' ? window.innerWidth : 1280);
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function getDeviceInfo(): DeviceInfo {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const platform = detectDevicePlatform();
  const layout = detectDeviceLayout(width);
  const isTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));
  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone));

  return {
    platform,
    layout,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    isMobile: layout === 'mobile',
    isTablet: layout === 'tablet',
    isDesktop: layout === 'desktop',
    isTouch,
    isStandalone,
    width
  };
}

export function syncDeviceAttributes(info?: DeviceInfo): DeviceInfo {
  const resolved = info ?? getDeviceInfo();
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-platform', resolved.platform);
    root.setAttribute('data-layout', resolved.layout);
    root.setAttribute('data-touch', resolved.isTouch ? 'true' : 'false');
    if (resolved.isStandalone) {
      root.setAttribute('data-standalone', 'true');
    } else {
      root.removeAttribute('data-standalone');
    }
  }
  return resolved;
}

export function useDevice(): DeviceInfo {
  const [device, setDevice] = useState<DeviceInfo>(() => syncDeviceAttributes());

  useEffect(() => {
    const update = () => {
      const next = syncDeviceAttributes(getDeviceInfo());
      setDevice((prev) =>
        prev.platform === next.platform &&
        prev.layout === next.layout &&
        prev.width === next.width &&
        prev.isTouch === next.isTouch &&
        prev.isStandalone === next.isStandalone
          ? prev
          : next
      );
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return device;
}
