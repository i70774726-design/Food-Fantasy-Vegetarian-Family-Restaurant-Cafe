import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Plus,
  QrCode as QrIcon,
  Settings,
  Trash2,
} from 'lucide-react';
import { RestaurantSettings, TableConfig } from '../types/restaurant';
import {
  buildWhatsAppAutoReplyTemplate,
  buildWhatsAppQrUrl,
  formatWhatsAppDisplay,
  normalizeWhatsAppNumber,
} from '../utils/whatsapp';

interface QrCodeGeneratorProps {
  settings: RestaurantSettings;
  tables: TableConfig[];
  onUpdateTables: (tables: TableConfig[]) => void;
  onOpenSettings: () => void;
}

export const QrCodeGenerator: React.FC<QrCodeGeneratorProps> = ({
  settings,
  tables,
  onUpdateTables,
  onOpenSettings,
}) => {
  const [tableNumber, setTableNumber] = useState(tables[4]?.number || '05');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);

  // Add new table form
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableLabel, setNewTableLabel] = useState('');
  const [newTableSeats, setNewTableSeats] = useState('4');

  const normalizedWhatsApp = normalizeWhatsAppNumber(settings.whatsappNumber);
  const hasWhatsAppNumber = normalizedWhatsApp.length >= 10;
  const formattedWhatsApp = formatWhatsAppDisplay(settings.whatsappNumber);
  const qrTargetUrl = buildWhatsAppQrUrl(settings.whatsappNumber, tableNumber);
  const autoReplyTemplate = buildWhatsAppAutoReplyTemplate(settings);

  useEffect(() => {
    if (!hasWhatsAppNumber || !qrTargetUrl) {
      setQrDataUrl('');
      return;
    }

    let active = true;
    QRCode.toDataURL(qrTargetUrl, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#18181B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [hasWhatsAppNumber, qrTargetUrl]);

  const downloadBrandedPng = async (targetTable: string) => {
    const url = buildWhatsAppQrUrl(settings.whatsappNumber, targetTable);
    if (!url) return;

    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, url, {
      width: 520,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#18181B',
        light: '#FFFFFF',
      },
    });

    const cardCanvas = document.createElement('canvas');
    cardCanvas.width = 720;
    cardCanvas.height = 900;
    const ctx = cardCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cardCanvas.width, cardCanvas.height);

    ctx.strokeStyle = '#E7E5E4';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, cardCanvas.width - 40, cardCanvas.height - 40);

    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(settings.name, cardCanvas.width / 2, 105, 620);

    ctx.fillStyle = '#15803D';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(
      `TABLE ${targetTable.trim() || '01'}`,
      cardCanvas.width / 2,
      155
    );

    ctx.drawImage(qrCanvas, 100, 190, 520, 520);

    ctx.fillStyle = '#18181B';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(
      'Scan to View Menu on WhatsApp',
      cardCanvas.width / 2,
      775
    );

    ctx.fillStyle = '#57534E';
    ctx.font = '400 18px sans-serif';
    ctx.fillText(
      'Opens WhatsApp directly with your table number pre-filled',
      cardCanvas.width / 2,
      815
    );

    const pngUrl = cardCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${settings.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-table-${targetTable
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyUrl = async () => {
    if (!qrTargetUrl) return;
    try {
      await navigator.clipboard.writeText(qrTargetUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleCopyAutoReply = async () => {
    try {
      await navigator.clipboard.writeText(autoReplyTemplate);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    const num = newTableNumber.trim();
    if (!num) return;
    if (tables.some((t) => t.number.toLowerCase() === num.toLowerCase())) {
      setTableNumber(num);
      setNewTableNumber('');
      return;
    }
    const created: TableConfig = {
      id: `tbl-${Date.now()}`,
      number: num,
      label: newTableLabel.trim() || `Table ${num}`,
      seats: Math.max(1, Number(newTableSeats) || 4),
    };
    onUpdateTables([...tables, created]);
    setTableNumber(num);
    setNewTableNumber('');
    setNewTableLabel('');
  };

  const handleDeleteTable = (id: string) => {
    if (tables.length <= 1) return;
    const remaining = tables.filter((t) => t.id !== id);
    onUpdateTables(remaining);
    if (!remaining.some((t) => t.number === tableNumber)) {
      setTableNumber(remaining[0].number);
    }
  };

  return (
    <div className="space-y-8">
      {/* Main Generator Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              WhatsApp Table QR Generator
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Each QR code encodes a direct WhatsApp Click-to-Chat link using the
              number saved in Restaurant Settings.
            </p>
          </div>

          {!hasWhatsAppNumber && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    WhatsApp Business number not configured
                  </p>
                  <p className="text-xs text-amber-900/80">
                    Save your restaurant WhatsApp number in Restaurant Settings
                    to activate QR codes and WhatsApp ordering links.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Open Settings</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-medium text-zinc-800 mb-1.5">
                Active WhatsApp Number
              </span>
              <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] flex items-center justify-between gap-2">
                <span className="font-mono text-sm text-zinc-900 truncate">
                  {hasWhatsAppNumber ? formattedWhatsApp : 'Not configured'}
                </span>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="text-xs font-medium text-emerald-800 hover:underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Managed from Restaurant Settings as the single source of truth.
              </p>
            </div>

            <div>
              <label
                htmlFor="qr-table-number"
                className="block text-sm font-medium text-zinc-800 mb-1.5"
              >
                Table Number
              </label>
              <input
                id="qr-table-number"
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="05"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              <p className="mt-1 text-xs text-stone-500">
                Pick a preset below or enter any custom table code.
              </p>
            </div>
          </div>

          {/* Quick Table Selector */}
          <div>
            <span className="block text-xs font-semibold text-stone-700 mb-2">
              Quick Select Configured Table
            </span>
            <div className="flex flex-wrap gap-2">
              {tables.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTableNumber(t.number)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl font-mono text-xs font-medium transition-colors cursor-pointer ${
                    tableNumber === t.number
                      ? 'bg-zinc-900 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  Table {t.number}
                </button>
              ))}
            </div>
          </div>

          {/* Encoded URL Preview */}
          <div className="p-4 rounded-2xl bg-[#FAF9F7] border border-stone-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-700">
                Encoded WhatsApp Click-to-Chat URL
              </span>
              {qrTargetUrl && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-zinc-900 cursor-pointer"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="font-mono text-xs text-zinc-700 break-all leading-relaxed">
              {qrTargetUrl || 'Set your WhatsApp Business number in Restaurant Settings to generate this link.'}
            </p>
          </div>

          {/* WhatsApp Business Auto-Reply Setup Helper */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-900">
                WhatsApp Business Auto-Greeting Template
              </span>
              <button
                type="button"
                onClick={handleCopyAutoReply}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                {copiedReply ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Template</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-emerald-900/80 leading-relaxed">
              When a guest scans the QR and manually sends the pre-filled
              message, set your WhatsApp Business Greeting Message to reply with
              your menu URL:
            </p>
            <pre className="p-3 rounded-xl bg-white/90 border border-emerald-200/60 text-xs font-mono text-zinc-800 whitespace-pre-wrap break-all">
              {autoReplyTemplate}
            </pre>
          </div>
        </div>

        {/* Right Live Scannable QR Preview */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center">
          <div className="w-full max-w-[300px] border border-stone-200 rounded-2xl p-6 bg-[#FAF9F7]">
            <p className="font-display text-lg font-semibold text-zinc-900 truncate">
              {settings.name}
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-800">
              TABLE {tableNumber.trim() || '01'}
            </p>

            <div className="mt-4 bg-white p-3 rounded-xl border border-stone-200 flex items-center justify-center aspect-square">
              {hasWhatsAppNumber && qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`WhatsApp QR code for Table ${tableNumber}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-stone-400 px-4">
                  <QrIcon className="w-10 h-10 mb-2" />
                  <span className="text-xs">
                    {hasWhatsAppNumber
                      ? 'Generating QR...'
                      : 'Add WhatsApp number in Settings'}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs font-medium text-zinc-800">
              Scan to Chat on WhatsApp
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-stone-500">
              {hasWhatsAppNumber ? formattedWhatsApp : 'Number not set'}
            </p>
          </div>

          <div className="mt-6 w-full max-w-[300px] space-y-2.5">
            <button
              type="button"
              onClick={() => downloadBrandedPng(tableNumber)}
              disabled={!hasWhatsAppNumber || !qrDataUrl}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Download QR as PNG</span>
            </button>

            {hasWhatsAppNumber && qrTargetUrl ? (
              <a
                href={qrTargetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-emerald-700/30 bg-emerald-50 text-emerald-900 text-sm font-medium hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span>Test QR in WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-700 text-sm font-medium hover:bg-stone-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Configure Number in Settings</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table Directory Management */}
      <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              Table Directory &amp; Batch QR Downloads
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Add dining tables and download unique WhatsApp QR codes for each
              table.
            </p>
          </div>

          <form
            onSubmit={handleAddTable}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={newTableNumber}
              onChange={(e) => setNewTableNumber(e.target.value)}
              placeholder="Table # (e.g. 07)"
              aria-label="New table number"
              className="w-32 min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
            <input
              type="text"
              value={newTableLabel}
              onChange={(e) => setNewTableLabel(e.target.value)}
              placeholder="Area label (optional)"
              aria-label="New table label"
              className="w-40 min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-200 bg-[#FAF9F7] text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
            <input
              type="number"
              min={1}
              max={20}
              value={newTableSeats}
              onChange={(e) => setNewTableSeats(e.target.value)}
              aria-label="Seats"
              className="w-16 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-stone-200 bg-[#FAF9F7] font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Table</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t) => {
            const url = buildWhatsAppQrUrl(settings.whatsappNumber, t.number);
            return (
              <div
                key={t.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  tableNumber === t.number
                    ? 'border-zinc-900 bg-[#FAF9F7]'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-semibold text-zinc-900">
                      Table {t.number}
                    </p>
                    <p className="text-xs text-stone-500">
                      {t.label} · {t.seats} seats
                    </p>
                  </div>
                  {tables.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteTable(t.id)}
                      aria-label={`Delete Table ${t.number}`}
                      className="p-1.5 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTableNumber(t.number)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={!hasWhatsAppNumber}
                    onClick={() => downloadBrandedPng(t.number)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </button>
                  {hasWhatsAppNumber && url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-700/30 bg-emerald-50 text-xs font-medium text-emerald-900 hover:bg-emerald-100 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Test</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
