import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Shield, Clock } from 'lucide-react';
import { generateSecurePayload, getSecondsRemaining, QR_REFRESH_INTERVAL } from '../utils/qrGenerator';

/**
 * DynamicQRCode Component
 * Displays a secure, time-based QR code that refreshes automatically
 * 
 * Features:
 * - TOTP-style refresh every 30 seconds
 * - Encrypted payload
 * - Auto-brightness (via CSS)
 * - Countdown timer
 */
const DynamicQRCode = ({ couponData, onRefresh }) => {
    const [qrPayload, setQrPayload] = useState(null);
    const [secondsRemaining, setSecondsRemaining] = useState(30);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Generate new QR payload
    const generateNewQR = useCallback(() => {
        setIsRefreshing(true);
        const payload = generateSecurePayload(couponData);
        setQrPayload(payload);
        setSecondsRemaining(payload.expiresIn);

        setTimeout(() => setIsRefreshing(false), 300);

        if (onRefresh) {
            onRefresh(payload);
        }
    }, [couponData, onRefresh]);

    // Initial generation and auto-refresh
    useEffect(() => {
        generateNewQR();

        // Update countdown every second
        const countdownInterval = setInterval(() => {
            const remaining = getSecondsRemaining();
            setSecondsRemaining(remaining);

            // Regenerate when expired
            if (remaining <= 1) {
                setTimeout(generateNewQR, 100);
            }
        }, 1000);

        return () => clearInterval(countdownInterval);
    }, [generateNewQR]);

    // Auto-brightness effect (maximize screen brightness)
    useEffect(() => {
        // Request fullscreen brightness if supported
        const requestBrightness = async () => {
            try {
                if ('wakeLock' in navigator) {
                    await navigator.wakeLock.request('screen');
                }
            } catch (e) {
                console.log('Wake lock not supported');
            }
        };

        requestBrightness();

        // Keep screen awake while showing QR
        document.body.style.backgroundColor = '#ffffff';

        return () => {
            document.body.style.backgroundColor = '';
        };
    }, []);

    // Get progress percentage for countdown bar
    const progressPercent = (secondsRemaining / QR_REFRESH_INTERVAL) * 100;

    // Generate fake QR pattern based on payload
    const generateQRPattern = () => {
        if (!qrPayload) return null;

        // Use payload hash to create deterministic pattern
        const hash = qrPayload.data.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const patterns = [];

        // Generate random-looking but deterministic pattern
        for (let i = 0; i < 64; i++) {
            const x = (i % 8) * 10 + 35;
            const y = Math.floor(i / 8) * 10 + 35;
            const show = ((hash + i * 7) % 3) !== 0;
            if (show) {
                patterns.push(
                    <rect key={i} x={x} y={y} width="5" height="5" fill="#000" />
                );
            }
        }

        return patterns;
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden qr-display">
            {/* Auto-brightness overlay style */}
            <style>{`
                .qr-display {
                    filter: brightness(1.1);
                }
                @media (prefers-color-scheme: dark) {
                    .qr-display {
                        background: #ffffff !important;
                    }
                }
            `}</style>

            {/* Security Badge */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                    <Shield className="w-5 h-5" />
                    <span className="font-bold text-sm">Secure QR Code</span>
                </div>
                <div className="flex items-center gap-2 text-white/90">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-mono">{secondsRemaining}s</span>
                </div>
            </div>

            {/* Countdown Progress Bar */}
            <div className="h-1 bg-gray-200">
                <div
                    className={`h-full transition-all duration-1000 ease-linear ${secondsRemaining <= 10 ? 'bg-red-500' :
                            secondsRemaining <= 20 ? 'bg-amber-500' : 'bg-green-500'
                        }`}
                    style={{ width: `${progressPercent}%` }}
                />
            </div>

            {/* QR Code Display */}
            <div className="p-6 flex flex-col items-center">
                <div className={`relative transition-all duration-300 ${isRefreshing ? 'scale-95 opacity-50' : 'scale-100 opacity-100'}`}>
                    {/* QR Code Frame */}
                    <div className="w-56 h-56 bg-white border-4 border-gray-900 rounded-xl p-3 shadow-inner">
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                            {/* QR Code finder patterns (corners) */}
                            {/* Top-left */}
                            <rect x="0" y="0" width="28" height="28" fill="#000" />
                            <rect x="4" y="4" width="20" height="20" fill="#fff" />
                            <rect x="8" y="8" width="12" height="12" fill="#000" />

                            {/* Top-right */}
                            <rect x="72" y="0" width="28" height="28" fill="#000" />
                            <rect x="76" y="4" width="20" height="20" fill="#fff" />
                            <rect x="80" y="8" width="12" height="12" fill="#000" />

                            {/* Bottom-left */}
                            <rect x="0" y="72" width="28" height="28" fill="#000" />
                            <rect x="4" y="76" width="20" height="20" fill="#fff" />
                            <rect x="8" y="80" width="12" height="12" fill="#000" />

                            {/* Dynamic pattern based on payload */}
                            {generateQRPattern()}

                            {/* Center icon */}
                            <rect x="42" y="42" width="16" height="16" rx="2" fill="#fff" />
                            <text x="50" y="54" textAnchor="middle" fontSize="10" fill="#1e40af">
                                {couponData.icon || '🎫'}
                            </text>
                        </svg>
                    </div>

                    {/* Refresh indicator */}
                    {isRefreshing && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-xl">
                            <RefreshCw className="w-8 h-8 text-green-600 animate-spin" />
                        </div>
                    )}
                </div>

                {/* Coupon Info */}
                <div className="mt-4 text-center">
                    <p className="text-gray-500 text-xs mb-1">รหัสคูปอง</p>
                    <p className="font-mono font-bold text-lg tracking-wider text-gray-900">{couponData.code}</p>
                </div>

                {/* Security Info */}
                <div className="mt-4 flex items-center gap-2 text-gray-400 text-xs">
                    <Shield className="w-3 h-3" />
                    <span>QR นี้ถูกเข้ารหัสและจะหมดอายุใน {secondsRemaining} วินาที</span>
                </div>

                {/* Manual refresh button */}
                <button
                    onClick={generateNewQR}
                    className="mt-4 flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                    <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    <span>รีเฟรช QR ใหม่</span>
                </button>
            </div>

            {/* Warning for low time */}
            {secondsRemaining <= 10 && (
                <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 text-center">
                    <p className="text-amber-700 text-sm font-medium">
                        ⚠️ QR จะหมดอายุเร็วๆ นี้ กรุณารอ QR ใหม่
                    </p>
                </div>
            )}
        </div>
    );
};

export default DynamicQRCode;
