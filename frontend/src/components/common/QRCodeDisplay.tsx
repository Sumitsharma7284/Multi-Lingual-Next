import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface QRCodeDisplayProps {
  qrCodeUrl?: string;
  referenceNo: string;
  size?: number;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ qrCodeUrl, referenceNo, size = 100 }) => {
  return (
    <div className="flex flex-col items-center p-3 bg-white border border-slate-200 rounded-lg shadow-sm text-center">
      {qrCodeUrl ? (
        <img
          src={qrCodeUrl}
          alt={`Digital Verification QR Code for ${referenceNo}`}
          width={size}
          height={size}
          className="rounded border border-slate-100"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="bg-slate-100 rounded flex items-center justify-center text-slate-400"
        >
          <ShieldCheck className="w-8 h-8 text-gov-700" />
        </div>
      )}
      <div className="mt-2 flex items-center text-[10px] text-slate-600 font-semibold tracking-wider uppercase">
        <ShieldCheck className="w-3 h-3 text-emerald-600 mr-1" />
        Digital Verification
      </div>
      <span className="text-[9px] text-slate-400 font-mono mt-0.5">{referenceNo}</span>
    </div>
  );
};
