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
  const startCode = 104;
  let checksum = startCode;
  let bits = CODE128_PATTERNS[startCode];

  for (let i = 0; i < sanitized.length; i += 1) {
    const code = sanitized.charCodeAt(i) - 32;
    checksum += code * (i + 1);
    bits += CODE128_PATTERNS[code];
  }

  const checkSymbol = checksum % 103;
  bits += CODE128_PATTERNS[checkSymbol];
  bits += CODE128_PATTERNS[106];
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
    <div className="flex flex-col items-center bg-white">
      <svg
        viewBox={`0 0 ${totalWidth} 32`}
        className="h-7 w-44 max-w-full"
        preserveAspectRatio="none"
        aria-label={`Barcode ${value}`}
      >
        <rect x={0} y={0} width={totalWidth} height={32} fill="#ffffff" />
        {rects.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={32}
            fill="#000000"
          />
        ))}
      </svg>
      <span className="mt-0.5 font-mono text-[8.5px] font-bold tracking-[0.18em] text-black">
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
      width: 120,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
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
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-xs"
    >
      <div
        data-receipt-print="true"
        data-light-surface="true"
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: '#ffffff', color: '#000000' }}
        className="w-full max-w-[310px] overflow-hidden rounded-xl border border-neutral-300 bg-white text-black shadow-xl"
      >
        {/* Top Modal Controls (hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-neutral-200 bg-white px-3.5 py-2">
          <span className="text-[10px] font-bold tracking-wider text-black uppercase">
            To&apos;lov Cheki · {displayCode}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="cursor-pointer rounded-lg p-1 text-neutral-600 hover:bg-neutral-100 hover:text-black"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Receipt Paper Body */}
        <div
          style={{ backgroundColor: '#ffffff', color: '#000000' }}
          className="space-y-2.5 bg-white px-3.5 py-3.5 text-[10px] leading-tight text-black print:px-0 print:py-0"
        >
          {/* Brand Header */}
          <div className="flex flex-col items-center border-b border-dashed border-neutral-400 pb-2.5 text-center">
            <div data-receipt-logo="true">
              <DeltaMark className="h-10 w-12 grayscale contrast-150" />
            </div>
            <span className="mt-1.5 text-sm font-black tracking-tight text-black">
              DELTA Xizmatlar
            </span>
            <p className="mt-0.5 text-[8.5px] font-semibold tracking-wider text-neutral-700 uppercase">
              Xizmat ko&apos;rsatish va to&apos;lov markazi
            </p>
          </div>

          {/* Order Meta */}
          <div className="space-y-1 border-b border-dashed border-neutral-400 pb-2 text-[9.5px]">
            <div className="flex justify-between gap-2">
              <span className="text-neutral-700">SANA / VAQT:</span>
              <span className="font-semibold text-black tabular-nums">
                {order.createdDate} · {order.createdAt}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-700">BUYURTMA ID:</span>
              <span className="font-mono font-bold text-black">
                {displayCode}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-700">TO&apos;LOV USULI:</span>
              <span className="font-bold text-black">
                {order.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-700">HOLATI:</span>
              <span className="font-extrabold text-black">
                {statusLabel}
              </span>
            </div>
          </div>

          {/* Services Breakdown */}
          <div className="space-y-1.5 border-b border-dashed border-neutral-400 pb-2">
            <p className="text-[8.5px] font-extrabold tracking-wider text-neutral-700 uppercase">
              Xizmatlar ro&apos;yxati
            </p>
            <div className="space-y-1">
              {order.services.map((srv, index) => (
                <div
                  key={srv.id || index}
                  className="flex items-start justify-between gap-2 text-[9.5px]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-black">
                      {index + 1}. {srv.name || srv.category}
                    </p>
                    {srv.category && srv.name && srv.category !== srv.name && (
                      <p className="text-[8.5px] text-neutral-700">{srv.category}</p>
                    )}
                    {srv.mixedDetails && (
                      <p className="text-[8.5px] text-neutral-700">
                        Izoh: {srv.mixedDetails}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-bold text-black tabular-nums">
                    {formatSpaceNumber(srv.price)} UZS
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-neutral-300 pt-1.5 text-[11px] font-black text-black">
              <span>JAMI:</span>
              <span className="tabular-nums">
                {formatSpaceNumber(order.totalAmount)} UZS
              </span>
            </div>
          </div>

          {/* Client & Staff Details */}
          <div className="space-y-1 border-b border-dashed border-neutral-400 pb-2 text-[9.5px]">
            <div className="flex justify-between gap-2">
              <span className="shrink-0 text-neutral-700">MIJOZ:</span>
              <span className="min-w-0 text-right font-bold break-words text-black">
                {order.clientName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0 text-neutral-700">TEL:</span>
              <span className="font-semibold text-black tabular-nums">
                {order.clientPhone || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0 text-neutral-700">MANZIL:</span>
              <span className="min-w-0 text-right font-medium break-words text-black">
                {order.clientAddress || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0 text-neutral-700">OPERATOR:</span>
              <span className="min-w-0 text-right font-semibold break-words text-black">
                {order.operatorName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0 text-neutral-700">KASSIR:</span>
              <span className="min-w-0 text-right font-semibold break-words text-black">
                {resolvedCashier}
              </span>
            </div>
          </div>

          {/* QR Code + Barcode Below */}
          <div className="flex flex-col items-center justify-center gap-2 bg-white pt-0.5">
            {qrDataUrl ? (
              <div className="rounded-lg border border-neutral-300 bg-white p-1.5">
                <img
                  src={qrDataUrl}
                  alt={`QR ${displayCode}`}
                  className="h-20 w-20 object-contain"
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-neutral-300 text-[9px] text-neutral-600">
                QR yuklanmoqda...
              </div>
            )}

            <Code128Svg value={displayCode} />
          </div>
        </div>

        {/* Footer Actions (hidden on print) */}
        <div className="no-print flex items-center justify-end gap-2 border-t border-neutral-200 bg-white px-3.5 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-neutral-100"
          >
            Yopish
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-neutral-800"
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
