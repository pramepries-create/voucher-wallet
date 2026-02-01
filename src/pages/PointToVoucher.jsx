import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Gift, Loader2, CheckCircle2, Sparkles, AlertTriangle, X, Ticket } from 'lucide-react';

// Token types data (same as VoucherWallet)
const tokenTypes = [
    {
        id: 'flips',
        name: 'FLIPS',
        fullName: 'FLIPS Rewards',
        logo: '/images/flips_token.png',
        balance: 50000,
        color: 'from-blue-500 to-cyan-400',
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-600'
    },
    {
        id: 'ctrlg',
        name: 'CTRL G',
        fullName: 'CTRL G Gaming',
        logo: '/images/ctrlg_token.png',
        balance: 9000,
        color: 'from-purple-500 to-indigo-400',
        bgColor: 'bg-purple-50',
        textColor: 'text-purple-600'
    },
    {
        id: 'tbf',
        name: 'TBF',
        fullName: 'The Boat Fund',
        logo: '/images/flips_token.png',
        balance: 1500,
        color: 'from-indigo-500 to-blue-400',
        bgColor: 'bg-indigo-50',
        textColor: 'text-indigo-600'
    }
];

// Redeemable vouchers catalog - Point-to-Voucher Mapping
const redeemableVouchers = {
    flips: [
        {
            id: 'v1',
            title: 'ดูหนังฟรี 1 ที่นั่ง',
            titleEn: 'Free Movie Ticket',
            points: 100,
            icon: '🎬',
            color: 'bg-teal-500',
            stock: 50,
            expiryDays: 30,
            conditions: [
                'ใช้ได้เฉพาะโรงภาพยนตร์ที่ร่วมรายการ',
                'ใช้ได้เฉพาะวันจันทร์-ศุกร์',
                'ไม่สามารถใช้กับที่นั่งพิเศษ'
            ]
        },
        {
            id: 'v2',
            title: 'กาแฟฟรี 1 แก้ว',
            titleEn: 'Free Coffee',
            points: 50,
            icon: '☕',
            color: 'bg-amber-500',
            stock: 100,
            expiryDays: 14,
            conditions: [
                'ใช้ได้ที่ร้านกาแฟพันธมิตร',
                'ไม่รวมเครื่องดื่มพิเศษ',
                'ใช้ได้ 1 แก้วต่อ 1 สิทธิ์'
            ]
        },
        {
            id: 'v3',
            title: 'ส่วนลด 20% อาหาร',
            titleEn: '20% Food Discount',
            points: 200,
            icon: '🍽️',
            color: 'bg-orange-500',
            stock: 30,
            expiryDays: 30,
            conditions: [
                'ใช้ได้กับร้านอาหารที่ร่วมรายการ',
                'ไม่สามารถใช้ร่วมกับโปรโมชั่นอื่น',
                'ยอดขั้นต่ำ 500 บาท'
            ]
        },
        {
            id: 'v4',
            title: 'ถ่ายรูปกับดารา (Group)',
            titleEn: 'Photo with Celebrity',
            points: 500,
            icon: '📸',
            color: 'bg-pink-500',
            stock: 10,
            expiryDays: 60,
            conditions: [
                'ใช้ได้เฉพาะงานอีเว้นท์ที่กำหนด',
                'ถ่ายรูปแบบกลุ่ม ไม่เกิน 5 คน',
                'ต้องลงทะเบียนล่วงหน้า 7 วัน'
            ]
        },
        {
            id: 'v5',
            title: 'เข้าชมกองถ่ายภาพยนตร์',
            titleEn: 'Movie Set Visit',
            points: 2400,
            icon: '🎬',
            color: 'bg-slate-600',
            stock: 5,
            expiryDays: 90,
            conditions: [
                'ใช้ได้เฉพาะวันที่มีการถ่ายทำ',
                'จำกัดจำนวน 20 คนต่อรอบ',
                'ลงทะเบียนล่วงหน้า 14 วัน'
            ]
        }
    ],
    ctrlg: [
        {
            id: 'cv1',
            title: 'ส่วนลด 20% Gaming Gear',
            titleEn: '20% Gaming Gear Discount',
            points: 500,
            icon: '🎮',
            color: 'bg-purple-500',
            stock: 20,
            expiryDays: 30,
            conditions: [
                'ใช้ได้กับสินค้าราคาปกติเท่านั้น',
                'ไม่สามารถใช้ร่วมกับโปรโมชั่นอื่น'
            ]
        },
        {
            id: 'cv2',
            title: 'VIP Pass งาน Esports',
            titleEn: 'Esports VIP Pass',
            points: 1000,
            icon: '🏆',
            color: 'bg-indigo-500',
            stock: 15,
            expiryDays: 60,
            conditions: [
                'ใช้ได้เฉพาะงาน CTRL G Championship',
                'รวมที่นั่ง VIP และ Meet & Greet'
            ]
        }
    ],
    tbf: [
        {
            id: 'tv1',
            title: 'ล่องเรือยอร์ช 1 วัน',
            titleEn: 'Yacht Day Trip',
            points: 5000,
            icon: '⛵',
            color: 'bg-blue-600',
            stock: 3,
            expiryDays: 90,
            conditions: [
                'จองล่วงหน้า 30 วัน',
                'รวมอาหารกลางวัน 1 มื้อ',
                'จำกัด 2 ท่านต่อ 1 สิทธิ์'
            ]
        }
    ]
};

// Generate random coupon code
const generateCouponCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `VCH-${code}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
};

// Calculate expiry date
const calculateExpiryDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear() + 543}`;
};

const PointToVoucher = () => {
    const navigate = useNavigate();
    const [selectedToken, setSelectedToken] = useState(null);
    const [tokenBalances, setTokenBalances] = useState(() => {
        const balances = {};
        tokenTypes.forEach(t => {
            balances[t.id] = t.balance;
        });
        return balances;
    });

    // Modal states
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [selectedVoucher, setSelectedVoucher] = useState(null);

    // Loading/Lock state
    const [isRedeeming, setIsRedeeming] = useState(false);
    const [lockedVoucherId, setLockedVoucherId] = useState(null);

    // Redeemed voucher info
    const [redeemedVoucher, setRedeemedVoucher] = useState(null);

    const currentBalance = selectedToken ? tokenBalances[selectedToken.id] : 0;

    const canRedeem = (voucherPoints) => {
        return currentBalance >= voucherPoints && !isRedeeming;
    };

    const handleRedeemClick = (voucher) => {
        if (!canRedeem(voucher.points)) return;
        setSelectedVoucher(voucher);
        setShowConfirmModal(true);
    };

    const handleConfirmRedeem = async () => {
        if (isRedeeming || !selectedVoucher) return;

        setIsRedeeming(true);
        setLockedVoucherId(selectedVoucher.id);
        setShowConfirmModal(false);

        try {
            // Simulate API call with delay (Lock period)
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Deduct points
            setTokenBalances(prev => ({
                ...prev,
                [selectedToken.id]: prev[selectedToken.id] - selectedVoucher.points
            }));

            // Generate voucher details
            const newVoucher = {
                ...selectedVoucher,
                code: generateCouponCode(),
                expiryDate: calculateExpiryDate(selectedVoucher.expiryDays),
                redeemedAt: new Date().toLocaleString('th-TH')
            };

            setRedeemedVoucher(newVoucher);
            setShowSuccessModal(true);
        } catch (error) {
            console.error('Redemption error:', error);
            // In real app, show error modal
        } finally {
            setIsRedeeming(false);
            setLockedVoucherId(null);
        }
    };

    const handleCloseSuccess = () => {
        setShowSuccessModal(false);
        setRedeemedVoucher(null);
        setSelectedVoucher(null);
    };

    const handleGoToWallet = () => {
        navigate('/voucher-wallet');
    };

    const vouchers = selectedToken ? redeemableVouchers[selectedToken.id] || [] : [];

    // Token List View
    if (!selectedToken) {
        return (
            <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
                {/* Header */}
                <div className="mb-6">
                    <Link to="/voucher-wallet" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-4">
                        <ArrowLeft className="w-5 h-5" />
                        <span>กลับ</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Sparkles className="w-7 h-7 text-amber-500" />
                        แลกคะแนนเป็นคูปอง
                    </h1>
                    <p className="text-gray-500 text-sm">เลือก Token ที่ต้องการใช้แลกคูปอง</p>
                </div>

                {/* Token Cards */}
                <div className="space-y-4">
                    {tokenTypes.map(token => (
                        <button
                            key={token.id}
                            onClick={() => setSelectedToken(token)}
                            className="w-full bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-all flex items-center justify-between group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 rounded-2xl ${token.bgColor} flex items-center justify-center p-2 border border-gray-100`}>
                                    <img src={token.logo} alt={token.name} className="w-full h-full object-contain" />
                                </div>
                                <div className="text-left">
                                    <h3 className="font-bold text-xl text-gray-900">{token.name}</h3>
                                    <p className="text-gray-500 text-sm">{token.fullName}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className={`font-bold text-2xl ${token.textColor}`}>{tokenBalances[token.id].toLocaleString()}</p>
                                    <p className="text-xs text-gray-400">คะแนน</p>
                                </div>
                                <ChevronRight className="w-6 h-6 text-gray-300 group-hover:text-gray-500 transition-colors" />
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // Voucher Catalog View
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header with gradient */}
            <div className={`bg-gradient-to-r ${selectedToken.color} text-white px-4 py-6`}>
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <button
                            onClick={() => setSelectedToken(null)}
                            className="flex items-center gap-2 text-white/90 hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>กลับ</span>
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-bold flex items-center gap-2">
                                <Sparkles className="w-5 h-5" />
                                แลกคะแนนเป็นคูปอง
                            </h1>
                            <p className="text-white/70 text-sm">{selectedToken.name}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-white/80 text-sm">คะแนนคงเหลือ</p>
                            <p className="text-3xl font-bold">{currentBalance.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-4">
                {/* Section Title */}
                <div className="flex items-center gap-2 mb-4">
                    <Gift className="w-5 h-5 text-gray-600" />
                    <h2 className="font-bold text-gray-900">คูปองที่แลกได้</h2>
                    <span className="text-sm text-gray-400">({vouchers.length} รายการ)</span>
                </div>

                {/* Voucher Cards */}
                <div className="space-y-3">
                    {vouchers.map(voucher => {
                        const isLocked = lockedVoucherId === voucher.id;
                        const hasEnoughPoints = currentBalance >= voucher.points;

                        return (
                            <div
                                key={voucher.id}
                                className={`rounded-xl overflow-hidden shadow-sm ${isLocked ? 'opacity-70' : ''}`}
                            >
                                <div className="flex">
                                    {/* Left colored section with icon */}
                                    <div className={`${voucher.color} w-24 flex items-center justify-center text-white`}>
                                        <span className="text-4xl">{voucher.icon}</span>
                                    </div>

                                    {/* Right content section */}
                                    <div className="flex-1 bg-white p-4">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-900 text-base leading-tight">
                                                    {voucher.title}
                                                </h3>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {voucher.titleEn}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    คงเหลือ {voucher.stock} สิทธิ์
                                                </p>
                                            </div>
                                            <span className={`text-lg font-bold ${hasEnoughPoints ? selectedToken.textColor : 'text-gray-400'}`}>
                                                {voucher.points.toLocaleString()}
                                                <span className="text-xs font-normal ml-1">คะแนน</span>
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                                            <span className="text-xs text-gray-400">
                                                อายุคูปอง {voucher.expiryDays} วัน
                                            </span>
                                            <button
                                                onClick={() => handleRedeemClick(voucher)}
                                                disabled={!hasEnoughPoints || isRedeeming}
                                                className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${hasEnoughPoints && !isRedeeming
                                                    ? 'bg-blue-900 text-white hover:bg-blue-800'
                                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                    }`}
                                            >
                                                {isLocked ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        กำลังแลก...
                                                    </>
                                                ) : !hasEnoughPoints ? (
                                                    'คะแนนไม่พอ'
                                                ) : (
                                                    'แลก'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {vouchers.length === 0 && (
                    <div className="bg-white rounded-2xl p-8 text-center">
                        <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-gray-400">ไม่มีคูปองให้แลก</h3>
                        <p className="text-gray-400 text-sm">ยังไม่มีคูปองสำหรับ Token นี้</p>
                    </div>
                )}
            </div>

            {/* Confirm Modal */}
            {showConfirmModal && selectedVoucher && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-hidden animate-slide-up">
                        {/* Modal Header */}
                        <div className="bg-gray-50 p-5 text-center relative border-b">
                            <div className="text-5xl mb-3">{selectedVoucher.icon}</div>
                            <h3 className="text-xl font-bold text-gray-900">ยืนยันการแลกคูปอง</h3>
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-5">
                            <div className="text-center mb-4">
                                <h4 className="font-bold text-lg text-gray-900">{selectedVoucher.title}</h4>
                                <p className="text-gray-500 text-sm">{selectedVoucher.titleEn}</p>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-600">คะแนนที่ใช้</span>
                                    <span className="font-bold text-red-600">-{selectedVoucher.points.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">คะแนนคงเหลือ</span>
                                    <span className="font-bold text-gray-900">
                                        {(currentBalance - selectedVoucher.points).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Conditions */}
                            <div className="mb-4">
                                <p className="text-gray-500 text-sm mb-2">เงื่อนไข:</p>
                                <ul className="space-y-1">
                                    {selectedVoucher.conditions?.map((c, i) => (
                                        <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                            <span className="text-gray-400">•</span>
                                            <span>{c}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 rounded-lg p-3 text-sm">
                                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                                <span>การแลกคูปองไม่สามารถยกเลิกได้</span>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50 flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-colors"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleConfirmRedeem}
                                disabled={isRedeeming}
                                className="flex-1 py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 transition-colors flex items-center justify-center gap-2"
                            >
                                {isRedeeming ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        กำลังแลก...
                                    </>
                                ) : (
                                    'ยืนยันแลก'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && redeemedVoucher && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-hidden animate-slide-up">
                        {/* Modal Header - Success */}
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-center relative">
                            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 className="w-12 h-12 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-white">แลกสำเร็จ!</h3>
                            <button
                                onClick={handleCloseSuccess}
                                className="absolute top-4 right-4 p-2 text-white/80 hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-5 text-center">
                            <div className="text-5xl mb-3">{redeemedVoucher.icon}</div>
                            <h4 className="font-bold text-xl text-gray-900 mb-1">{redeemedVoucher.title}</h4>
                            <p className="text-gray-500 text-sm mb-4">{redeemedVoucher.titleEn}</p>

                            {/* Coupon Code Box */}
                            <div className="bg-gray-100 rounded-xl p-4 mb-4">
                                <p className="text-xs text-gray-400 mb-1">รหัสคูปอง</p>
                                <p className="text-xl font-mono font-bold text-gray-900">{redeemedVoucher.code}</p>
                            </div>

                            <div className="flex justify-between text-sm text-gray-600 mb-4">
                                <span>หมดอายุ:</span>
                                <span className="font-medium">{redeemedVoucher.expiryDate}</span>
                            </div>

                            <div className="flex items-center gap-2 bg-blue-50 text-blue-700 rounded-lg p-3 text-sm">
                                <Ticket className="w-5 h-5 flex-shrink-0" />
                                <span>คูปองถูกเพิ่มเข้า Voucher Wallet แล้ว</span>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50 flex gap-3">
                            <button
                                onClick={handleCloseSuccess}
                                className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-colors"
                            >
                                แลกต่อ
                            </button>
                            <button
                                onClick={handleGoToWallet}
                                className="flex-1 py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 transition-colors"
                            >
                                ดูใน Wallet
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom animation style */}
            <style jsx>{`
                @keyframes slide-up {
                    from {
                        transform: translateY(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
                .animate-slide-up {
                    animation: slide-up 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default PointToVoucher;
