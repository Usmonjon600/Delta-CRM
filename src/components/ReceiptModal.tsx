import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { Printer, X } from 'lucide-react';
import type { OperatorOrder } from '../services/operatorService';
import { formatSpaceNumber } from '../services/treasuryService';
import { DeltaMark } from './BrandLogo';

interface ReceiptModalProps {
  order: OperatorOrder;
  cashierName?: string;
  onClose: () => void;
}

// Standard Code 128B patterns (values 0..106)
const CODE128_PATTERNS: string[] = [
  '11011001100', '11001101100', '11001100110', '10010011000', '10010001100',
  '10001001100', '10011001000', '10011000100', '10001100100', '11001001000',
  '11001000100', '11000100100', '10110011100', '10011011100', '10011001110',
  '10111001100', '10011101100', '10011100110', '11001110010', '11001011100',
  '11001001110', '11011100100', '11001110100', '11101101110', '11101001100',
  '11100101100', '11100100110', '11101100100', '11100110100', '11100110010',
  '11011011000', '11011000110', '11000110110', '10100011000', '10001011000',
  '10001000110', '10110001000', '10001101000', '10001100010', '11010001000',
  '11000101000', '11000100010', '10110111000', '10110001110', '10001101110',
  '10111011000', '10111000110', '10001110110', '11101110110', '11010001110',
  '11000101110', '11011101000', '11011100010', '11011101110', '11101011000',
  '11101000110', '11100010110', '11101101000', '11101100010', '11100011010',
  '11101111010', '11001000010', '11110001010', '10100110000', '10100001100',
  '10010110000', '10010000110', '10000101100', '10000100110', '10110010000',
  '10110000100', '10011010000', '10011000010', '10000110100', '10000110010',
  '11000010010', '11001010000', '11110111010', '11000010100', '10001111010',
  '10100111100', '10010111100', '10010011110', '10111100100', '10011110100',
  '10011110010', '11110100100', '11110010100', '11110010010', '11011011110',
  '11011110110', '11110110110', '10101111000', '10100011110', '10001011110',
  '10111101000', '10111100010', '11110101000', '11110100010', '10111011110',
  '10111101110', '11101011110', '11110101110', '11010000100', '11010010000',
  '11010011100', '1100011101011',
];

function encodeCode128B(value: string): string {
  const sanitized = value.replace(/[^\x20-\x7E]/g, '') || 'DELTA';
  const startCode = 104; // Start B
  let checksum = startCode;
  let bits = CODE128_PATTERNS[startCode];

  for (let i = 0; i < sanitized.length; i += 1) {
    const code = sanitized.charCodeAt(i) - 32;
    checksum += code * (i + 1);
    bits += CODE128_PATTERNS[code];
  }

  const checkSymbol = checksum % 103;
  bits += CODE128_PATTERNS[checkSymbol];
  bits += CODE128_PATTERNS[106]; // Stop
  return bits;
}

function Code128Svg({ value }: { value: string }) {
  const bits = useMemo(() => encodeCode128B(value), [value]);
  const totalWidth = bits.length;

  const rects = useMemo(() => {
    const bars: { x: number; w: number }[] = [];
    let i = 0;
    while (i < bits.length) {
      if (bits[i] === '1') {
        const start = i;
        while (i < bits.length && bits[i] === '1') i += 1;
        bars.push({ x: start, w: i - start });
      } else {
        i += 1;
      }
    }
    return bars;
  }, [bits]);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${totalWidth} 38`}
        className="h-10 w-52 max-w-full"
        preserveAspectRatio="none"
        aria-label={`Barcode ${value}`}
      >
        <rect x={0} y={0} width={totalWidth} height={38} fill="#ffffff" />
        {rects.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={38}
            fill="#0f172a"
          />
        ))}
      </svg>
      <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.2em] text-slate-800">
        {value}
      </span>
    </div>
  );
}

export function ReceiptModal({ order, cashierName, onClose }: ReceiptModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const displayCode = order.orderCode.startsWith('#')
    ? order.orderCode.slice(1)
    : order.orderCode;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    const payload = [
      'DELTA Xizmatlar',
      `ID: ${displayCode}`,
      `Mijoz: ${order.clientName}`,
      `Summa: ${formatSpaceNumber(order.totalAmount)} UZS`,
      `Sana: ${order.createdDate} ${order.createdAt}`,
      `Holat: ${order.approvalStatus}`,
    ].join('\n');

    QRCode.toDataURL(payload, {
      width: 140,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [displayCode, order]);

  const resolvedCashier = order.cashierName || cashierName || 'Kassir';
  const statusLabel =
    order.approvalStatus === 'APPROVED'
      ? 'TASDIQLANGAN'
      : order.approvalStatus === 'REJECTED'
        ? 'RAD ETILGAN'
        : 'KUTILMOQDA';

  const modal = (
    <div
      data-receipt-root="true"
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-xs"
    >
      <div
        data-receipt-print="true"
        data-light-surface="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
      >
        {/* Top Modal Controls (hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
          <span className="text-[11px] font-extrabold tracking-wider text-slate-600 uppercase">
            To&apos;lov Cheki · {displayCode}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Receipt Paper Body */}
        <div className="space-y-3.5 px-5 py-5 text-xs text-slate-900">
          {/* Brand Header */}
          <div className="flex flex-col items-center border-b border-dashed border-slate-300 pb-3.5 text-center">
            <DeltaMark className="h-14 w-16" />
            <span className="mt-2 text-lg font-black tracking-tight text-slate-900">
              DELTA <span className="text-emerald-600">Xizmatlar</span>
            </span>
            <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Xizmat ko&apos;rsatish va to&apos;lov markazi
            </p>
          </div>

          {/* Order Meta */}
          <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">SANA / VAQT:</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {order.createdDate} · {order.createdAt}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">BUYURTMA ID:</span>
              <span className="font-mono font-bold text-slate-900">
                {displayCode}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">TO&apos;LOV USULI:</span>
              <span className="font-bold text-slate-900">
                {order.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">HOLATI:</span>
              <span
                className={`font-extrabold ${
                  order.approvalStatus === 'APPROVED'
                    ? 'text-emerald-700'
                    : order.approvalStatus === 'REJECTED'
                      ? 'text-rose-600'
                      : 'text-amber-600'
                }`}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          {/* Services Breakdown */}
          <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
            <p className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              Xizmatlar ro&apos;yxati
            </p>
            <div className="space-y-1.5">
              {order.services.map((srv, index) => (
                <div
                  key={srv.id || index}
                  className="flex items-start justify-between gap-2 text-[11px]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">
                      {index + 1}. {srv.name || srv.category}
                    </p>
                    {srv.category && srv.name && srv.category !== srv.name && (
                      <p className="text-[10px] text-slate-500">{srv.category}</p>
                    )}
                    {srv.mixedDetails && (
                      <p className="text-[10px] text-slate-500">
                        Izoh: {srv.mixedDetails}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                    {formatSpaceNumber(srv.price)} UZS
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-900">
              <span>JAMI:</span>
              <span className="text-emerald-700 tabular-nums">
                {formatSpaceNumber(order.totalAmount)} UZS
              </span>
            </div>
          </div>

          {/* Client & Staff Details */}
          <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">MIJOZ:</span>
              <span className="text-right font-bold text-slate-900">
                {order.clientName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">TEL:</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {order.clientPhone || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">MANZIL:</span>
              <span className="text-right font-medium text-slate-700">
                {order.clientAddress || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">OPERATOR:</span>
              <span className="font-semibold text-slate-900">
                {order.operatorName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">KASSIR:</span>
              <span className="font-semibold text-slate-900">
                {resolvedCashier}
              </span>
            </div>
          </div>

          {/* QR Code + Barcode Below */}
          <div className="flex flex-col items-center justify-center gap-3 pt-1">
            {qrDataUrl ? (
              <div className="rounded-xl border border-slate-200 bg-white p-2">
                <img
                  src={qrDataUrl}
                  alt={`QR ${displayCode}`}
                  className="h-28 w-28 object-contain"
                />
              </div>
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-xl border border-slate-200 text-[10px] text-slate-400">
                QR yuklanmoqda...
              </div>
            )}

            <Code128Svg value={displayCode} />

            <p className="text-center text-[10px] font-medium text-slate-500">
              Xizmatimizdan foydalanganingiz uchun rahmat!
            </p>
          </div>
        </div>

        {/* Footer Actions (hidden on print) */}
        <div className="no-print flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Yopish
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Chop etish / Print</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
