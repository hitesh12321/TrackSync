import { QRCodeSVG } from 'qrcode.react';
import { cn } from '@/lib/utils';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
  level?: 'L' | 'M' | 'Q' | 'H';
  includeMargin?: boolean;
}

export const QRCode = ({ 
  value, 
  size = 200, 
  className,
  level = 'M',
  includeMargin = true 
}: QRCodeProps) => {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level={level}
      includeMargin={includeMargin}
      className={cn("border rounded-lg shadow-soft", className)}
    />
  );
};