import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import Svg, { Rect } from 'react-native-svg';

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
    const safeVal = value && value.trim().length > 0 ? value.trim() : 'KORA:CHK:v1:KRA-849201:4829:atelier:local';
    const qr = QRCode.create(safeVal, { errorCorrectionLevel: 'M' });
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

  return (
    <Svg width={modulesSize} height={modulesSize} viewBox={`0 0 ${modulesSize} ${modulesSize}`}>
      <Rect x={0} y={0} width={modulesSize} height={modulesSize} fill={lightColor} rx={8} />
      {rects.map((r, idx) => (
        <Rect key={idx} x={r.x} y={r.y} width={r.w} height={r.h} fill={darkColor} />
      ))}
    </Svg>
  );
}
