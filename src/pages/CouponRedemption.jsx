import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    QrCode,
    Search,
    CheckCircle,
    XCircle,
    AlertCircle,
    Loader2,
    Sparkles,
    Camera,
    X,
    RotateCcw,
    User,
    MapPin,
    Clock,
    Shield,
    Volume2,
    VolumeX
} from 'lucide-react';
import { validateCoupon, redeemCoupon } from '../services/couponApi';
import { decryptAndValidatePayload } from '../utils/qrGenerator';
import { successFeedback, errorFeedback, playScan } from '../utils/scannerAudio';
import { logRedemption, getCurrentStaff, getAuditStats } from '../services/auditLog';

const CouponRedemption = () => {
    // States
    const [code, setCode] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, preview, confirming, success, error
    const [coupon, setCoupon] = useState(null);
    const [error, setError] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [staff, setStaff] = useState(null);
    const [stats, setStats] = useState({ totalToday: 0, successToday: 0, failedToday: 0 });
    const [lastLog, setLastLog] = useState(null);

    // Initialize staff and stats
    useEffect(() => {
        setStaff(getCurrentStaff());
        setStats(getAuditStats());
    }, []);

    // Handle code input change
    const handleCodeChange = (e) => {
        setCode(e.target.value.toUpperCase());
        if (status === 'error') {
            setStatus('idle');
            setError('');
        }
    };

    // Validate coupon code
    const handleValidate = async () => {
        if (!code.trim()) {
            setError('กรุณากรอกรหัสคูปอง');
            setStatus('error');
            return;
        }

        setStatus('loading');
        setError('');

        try {
            const result = await validateCoupon(code);

            if (result.success) {
                if (soundEnabled) playScan();
                setCoupon(result.coupon);
                setStatus('preview');
            } else {
                if (soundEnabled) errorFeedback();
                setError(result.error);
                setCoupon(result.coupon || null);
                setStatus('error');
            }
        } catch (err) {
            if (soundEnabled) errorFeedback();
            setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
            setStatus('error');
        }
    };

    // Confirm redemption
    const handleRedeem = async () => {
        setStatus('confirming');

        try {
            const result = await redeemCoupon(code);

            if (result.success) {
                if (soundEnabled) successFeedback();
                setTransactionId(result.transactionId);

                // Log successful redemption
                const log = logRedemption({
                    couponId: coupon.id,
                    couponCode: coupon.code,
                    couponTitle: coupon.title,
                    customerId: coupon.userId || 'USR001',
                    customerName: coupon.userName || 'คุณลูกค้า',
                    status: 'success',
                    pointsRedeemed: coupon.points
                });
                setLastLog(log);
                setStats(getAuditStats());

                setStatus('success');
            } else {
                if (soundEnabled) errorFeedback();

                // Log failed redemption
                logRedemption({
                    couponId: coupon?.id,
                    couponCode: code,
                    couponTitle: coupon?.title,
                    customerId: 'unknown',
                    customerName: 'unknown',
                    status: 'failed',
                    errorReason: result.error
                });
                setStats(getAuditStats());

                setError(result.error);
                setStatus('error');
            }
        } catch (err) {
            if (soundEnabled) errorFeedback();
            setError('เกิดข้อผิดพลาดในการแลกคูปอง');
            setStatus('error');
        }
    };

    // Reset to initial state
    const handleReset = () => {
        setCode('');
        setStatus('idle');
        setCoupon(null);
        setError('');
        setTransactionId('');
        setLastLog(null);
    };

    // Handle encrypted QR code (simulated)
    const handleEncryptedQR = (encryptedData) => {
        if (soundEnabled) playScan();

        const result = decryptAndValidatePayload(encryptedData);

        if (result.valid) {
            setCode(result.couponCode);
            setShowScanner(false);

            // Auto validate
            setTimeout(() => {
                handleValidateWithCode(result.couponCode);
            }, 300);
        } else {
            if (soundEnabled) errorFeedback();
            setError(result.error);
            setStatus('error');
            setShowScanner(false);

            // Log failed scan
            logRedemption({
                couponCode: 'ENCRYPTED',
                status: 'failed',
                errorReason: result.error,
                customerId: 'unknown',
                customerName: 'unknown'
            });
            setStats(getAuditStats());
        }
    };

    const handleValidateWithCode = async (codeToValidate) => {
        if (!codeToValidate.trim()) return;

        setStatus('loading');
        setError('');

        try {
            const result = await validateCoupon(codeToValidate);

            if (result.success) {
                setCoupon(result.coupon);
                setStatus('preview');
            } else {
                if (soundEnabled) errorFeedback();
                setError(result.error);
                setCoupon(result.coupon || null);
                setStatus('error');
            }
        } catch (err) {
            if (soundEnabled) errorFeedback();
            setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
            setStatus('error');
        }
    };

    // Get token badge color
    const getTokenColor = (tokenType) => {
        return 'bg-slate-100 text-slate-700';
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-700 to-slate-600 text-white px-4 py-6">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <Link
                            to="/voucher-wallet"
                            className="flex items-center gap-2 text-white/90 hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>กลับ</span>
                        </Link>

                        {/* Sound toggle */}
                        <button
                            onClick={() => setSoundEnabled(!soundEnabled)}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title={soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
                        >
                            {soundEnabled ? (
                                <Volume2 className="w-5 h-5" />
                            ) : (
                                <VolumeX className="w-5 h-5" />
                            )}
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <QrCode className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">สแกนแลกคูปอง</h1>
                            <p className="text-white/70 text-sm">Merchant Scanner</p>
                        </div>
                    </div>

                    {/* Staff Info Bar */}
                    {staff && (
                        <div className="mt-4 flex items-center justify-between bg-white/10 rounded-xl px-4 py-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">{staff.name}</p>
                                    <div className="flex items-center gap-1 text-white/70 text-xs">
                                        <MapPin className="w-3 h-3" />
                                        <span>{staff.branchName}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold">{stats.successToday}</p>
                                <p className="text-white/70 text-xs">สแกนวันนี้</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-6">
                {/* Input Section */}
                {(status === 'idle' || status === 'loading' || status === 'error') && (
                    <div className="bg-white rounded-2xl shadow-sm p-6 mb-4">
                        <h2 className="font-bold text-gray-900 mb-4">กรอกรหัสคูปอง</h2>

                        <div className="flex gap-3 mb-4">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={code}
                                    onChange={handleCodeChange}
                                    onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
                                    placeholder="เช่น MVF1121-145"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-mono text-lg tracking-wider focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                                    disabled={status === 'loading'}
                                />
                                {code && (
                                    <button
                                        onClick={() => setCode('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={handleValidate}
                                disabled={status === 'loading' || !code.trim()}
                                className="px-6 py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                {status === 'loading' ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Search className="w-5 h-5" />
                                )}
                                ตรวจสอบ
                            </button>
                        </div>

                        {/* Error Message */}
                        {status === 'error' && error && (
                            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 mb-4 animate-shake">
                                <XCircle className="w-6 h-6 flex-shrink-0" />
                                <div>
                                    <p className="font-bold">ไม่สามารถแลกได้</p>
                                    <p className="text-sm">{error}</p>
                                </div>
                            </div>
                        )}

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-200"></div>
                            <span className="text-gray-400 text-sm">หรือ</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                        </div>

                        {/* QR Scanner Button */}
                        <button
                            onClick={() => setShowScanner(true)}
                            className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
                        >
                            <Camera className="w-6 h-6" />
                            <span className="font-bold">สแกน QR Code ลูกค้า</span>
                        </button>
                    </div>
                )}

                {/* Coupon Preview */}
                {status === 'preview' && coupon && (
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-4">
                        {/* Coupon Header */}
                        <div className="bg-gradient-to-r from-slate-100 to-slate-50 p-6 border-b">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-4xl">
                                    {coupon.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${getTokenColor(coupon.tokenType)}`}>
                                            {coupon.tokenType}
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-md">
                                            <CheckCircle className="w-3 h-3" />
                                            ใช้ได้
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-xl text-gray-900">{coupon.title}</h3>
                                    <p className="text-gray-500 text-sm">{coupon.titleEn}</p>
                                </div>
                            </div>
                        </div>

                        {/* Coupon Details */}
                        <div className="p-6">
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-400 text-xs mb-1">รหัสคูปอง</p>
                                    <p className="font-mono font-bold text-gray-900 tracking-wider">{coupon.code}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-400 text-xs mb-1">คะแนนที่ใช้</p>
                                    <p className="font-bold text-gray-900">{coupon.points.toLocaleString()} คะแนน</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-400 text-xs mb-1">วันหมดอายุ</p>
                                    <p className="font-bold text-gray-900">{coupon.expiry}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-400 text-xs mb-1">เจ้าของคูปอง</p>
                                    <p className="font-bold text-gray-900">{coupon.userName}</p>
                                </div>
                            </div>

                            {/* Warning */}
                            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl mb-6">
                                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-amber-800 font-medium text-sm">ยืนยันก่อนแลก</p>
                                    <p className="text-amber-700 text-sm">เมื่อกดยืนยันแล้ว คูปองจะถูกใช้ทันทีและไม่สามารถยกเลิกได้</p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleReset}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleRedeem}
                                    className="flex-1 py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Sparkles className="w-5 h-5" />
                                    ยืนยันแลกคูปอง
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Confirming State */}
                {status === 'confirming' && (
                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                        <Loader2 className="w-16 h-16 text-slate-600 mx-auto mb-4 animate-spin" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">กำลังดำเนินการ...</h3>
                        <p className="text-gray-500">กรุณารอสักครู่</p>
                    </div>
                )}

                {/* Success State */}
                {status === 'success' && (
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden animate-success-pop">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-8 text-center text-white">
                            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-once">
                                <CheckCircle className="w-12 h-12" />
                            </div>
                            <h2 className="text-3xl font-bold mb-2">สำเร็จ!</h2>
                            <p className="text-white/80">คูปองได้ถูกใช้งานเรียบร้อยแล้ว</p>
                        </div>

                        <div className="p-6">
                            {coupon && (
                                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                    <div className="flex items-center gap-3 mb-3">
                                        <span className="text-3xl">{coupon.icon}</span>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{coupon.title}</h4>
                                            <p className="text-gray-500 text-sm">{coupon.userName}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 border-t border-gray-200 pt-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Transaction ID</span>
                                            <span className="font-mono font-bold text-gray-900">{transactionId}</span>
                                        </div>
                                        {lastLog && (
                                            <>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">พนักงาน</span>
                                                    <span className="text-gray-900">{lastLog.staffName}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">สาขา</span>
                                                    <span className="text-gray-900">{lastLog.branchName}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">เวลา</span>
                                                    <span className="text-gray-900">
                                                        {new Date(lastLog.timestamp).toLocaleString('th-TH')}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleReset}
                                className="w-full py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <RotateCcw className="w-5 h-5" />
                                สแกนคูปองถัดไป
                            </button>
                        </div>
                    </div>
                )}

                {/* Sample Codes (for testing) */}
                {(status === 'idle' || status === 'error') && (
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="font-bold text-gray-900 mb-3">รหัสทดสอบ</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {['MVF1121-145', 'CTG2024-001', 'TBF2024-001', 'HTL2024-001', 'AGP325-009'].map((testCode) => (
                                <button
                                    key={testCode}
                                    onClick={() => setCode(testCode)}
                                    className="px-3 py-2 text-sm font-mono bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-700 transition-colors"
                                >
                                    {testCode}
                                </button>
                            ))}
                        </div>
                        <p className="text-gray-400 text-xs mt-3">* คลิกเพื่อใส่รหัสทดสอบ</p>
                    </div>
                )}
            </div>

            {/* QR Scanner Modal (Mock) */}
            {showScanner && (
                <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
                    {/* Scanner Header */}
                    <div className="flex items-center justify-between p-4 bg-black/50">
                        <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-green-400" />
                            <span className="text-white font-bold">Secure Scanner</span>
                        </div>
                        <button
                            onClick={() => setShowScanner(false)}
                            className="p-2 text-white/80 hover:text-white"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Scanner View (Mock) */}
                    <div className="flex-1 flex items-center justify-center p-8">
                        <div className="relative w-72 h-72 border-2 border-white/30 rounded-2xl overflow-hidden">
                            {/* Corner Markers */}
                            <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-green-400"></div>
                            <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-green-400"></div>
                            <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-green-400"></div>
                            <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-green-400"></div>

                            {/* Scan Line Animation */}
                            <div className="absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-scan"></div>

                            {/* Camera Placeholder */}
                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                <Camera className="w-16 h-16 text-gray-600" />
                            </div>
                        </div>
                    </div>

                    {/* Info text */}
                    <div className="text-center pb-4">
                        <p className="text-white/60 text-sm">
                            ให้ลูกค้าแสดง QR Code ที่มี Countdown Timer
                        </p>
                    </div>

                    {/* Mock Scan Buttons */}
                    <div className="p-6 bg-black/50">
                        <p className="text-white/60 text-center text-sm mb-4">
                            (Demo) เลือกคูปองเพื่อจำลองการสแกน
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { code: 'MVF1121-145', label: '🎬 ดูหนังฟรี' },
                                { code: 'CTG2024-001', label: '🎮 Gaming Gear' },
                                { code: 'TBF2024-001', label: '⛵ ล่องเรือ' },
                                { code: 'HTL2024-001', label: '🏨 ห้องพัก' }
                            ].map((item) => (
                                <button
                                    key={item.code}
                                    onClick={() => {
                                        setCode(item.code);
                                        setShowScanner(false);
                                        if (soundEnabled) playScan();
                                        setTimeout(() => handleValidateWithCode(item.code), 300);
                                    }}
                                    className="px-4 py-3 bg-white/10 backdrop-blur border border-white/20 rounded-xl text-white hover:bg-white/20 transition-colors text-left"
                                >
                                    <span className="text-lg">{item.label}</span>
                                    <p className="text-xs text-white/60 font-mono">{item.code}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* CSS for animations */}
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake {
                    animation: shake 0.3s ease-in-out;
                }
                @keyframes success-pop {
                    0% { transform: scale(0.9); opacity: 0; }
                    50% { transform: scale(1.02); }
                    100% { transform: scale(1); opacity: 1; }
                }
                .animate-success-pop {
                    animation: success-pop 0.4s ease-out;
                }
                @keyframes bounce-once {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
                .animate-bounce-once {
                    animation: bounce-once 0.5s ease-out;
                }
                @keyframes scan {
                    0%, 100% { top: 10%; opacity: 0.5; }
                    50% { top: 85%; opacity: 1; }
                }
                .animate-scan {
                    animation: scan 2s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
};

export default CouponRedemption;
