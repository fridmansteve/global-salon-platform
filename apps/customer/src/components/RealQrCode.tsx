import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import Svg, { Rect } from 'react-native-svg';
import { Text, View } from 'react-native';

interface RealQrCodeProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
}

export function RealQrCode({
  value,
  size = 188,
  darkColor = '#171412',
  lightColor = '#FFFFFF',
}: RealQrCodeProps) {
  const { modulesSize, rects } = useMemo(() => {
    if (!value || value.trim().length === 0) return { modulesSize: size, rects: [] };
    const qr = QRCode.create(value.trim(), { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const quietZone = 2;
    const totalCount = count + quietZone * 2;
    const cell = size / totalCount;
    const out: { x: number; y: number; w: number; h: number }[] = [];

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (data[row * count + col]) {
          out.push({
            x: (col + quietZone) * cell,
            y: (row + quietZone) * cell,
            w: cell + 0.25,
            h: cell + 0.25,
          });
        }
      }
    }

    return { modulesSize: size, rects: out };
  }, [value, size]);

  if (!value || value.trim().length === 0) {
    return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', backgroundColor: lightColor, borderRadius: 8, padding: 12 }}><Text style={{ color: darkColor, textAlign: 'center' }}>QR pass unavailable. Open Bookings to request a fresh check-in code.</Text></View>;
  }

  return (
    <Svg width={modulesSize} height={modulesSize} viewBox={`0 0 ${modulesSize} ${modulesSize}`}>
      <Rect x={0} y={0} width={modulesSize} height={modulesSize} fill={lightColor} rx={8} />
      {rects.map((r, idx) => (
        <Rect key={idx} x={r.x} y={r.y} width={r.w} height={r.h} fill={darkColor} />
      ))}
    </Svg>
  );
}
