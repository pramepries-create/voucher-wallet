import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Ticket, Gift, Clock, CheckCircle, XCircle, AlertCircle, X, Sparkles, ScanLine, Layers } from 'lucide-react';
import { defaultWalletData } from '../data/mockData';
import { QRCodeSVG } from 'qrcode.react';

// Token types data
const tokenTypes = [
    {
        id: 'flips',
        name: 'FLIPS',
        fullName: 'FLIPS Rewards',
        logo: '/images/flips_token.png',
        balance: 50000,
        color: 'from-slate-700 to-slate-600',
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700'
    },
    {
        id: 'ctrlg',
        name: 'CTRL G',
        fullName: 'CTRL G Gaming',
        logo: '/images/ctrlg_token.png',
        balance: 9000,
        color: 'from-slate-700 to-slate-600',
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700'
    },
    {
        id: 'tbf',
        name: 'TBF',
        fullName: 'The Boat Fund',
        logo: '/images/flips_token.png',
        balance: 1500,
        color: 'from-slate-700 to-slate-600',
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700'
    },
    {
        id: 'hotel',
        name: 'Hotel',
        fullName: 'Hotel Rewards',
        logo: '/images/flips_token.png',
        balance: 8000,
        color: 'from-slate-700 to-slate-600',
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700'
    }
];

// Mock coupon data with conditions
const couponsData = {
    flips: [
        {
            id: 1,
            title: 'ดูหนังฟรี 1 ที่นั่ง',
            titleEn: 'Free Movie Ticket',
            code: 'MVF1121-145',
            expiry: '31 ม.ค. 2569',
            expiryDays: 30,
            points: 100,
            status: 'available',
            icon: '🎬',
            image: '/images/cinema_ticket.png',
            color: 'bg-teal-500',
            conditions: [
                'ใช้ได้เฉพาะโรงภาพยนตร์ที่ร่วมรายการ',
                'ใช้ได้เฉพาะวันจันทร์-ศุกร์ (ไม่รวมวันหยุดนักขัตฤกษ์)',
                'ไม่สามารถใช้กับที่นั่งพิเศษ (VIP / IMAX / 4DX)',
                'ต้องทำการจองล่วงหน้าอย่างน้อย 1 วัน'
            ]
        },
        {
            id: 2,
            title: 'ถ่ายรูปกับดารา (Group)',
            titleEn: 'Photo with Celebrity',
            code: 'AGP325-009',
            expiry: '1 ม.ค. 2569',
            expiryDays: 30,
            points: 500,
            status: 'expired',
            icon: '📸',
            image: '/images/photo.png',
            color: 'bg-amber-500',
            conditions: [
                'ใช้ได้เฉพาะงานอีเว้นท์ที่กำหนด',
                'ถ่ายรูปแบบกลุ่ม ไม่เกิน 5 คน',
                'ไม่สามารถเปลี่ยนดาราได้',
                'ต้องลงทะเบียนล่วงหน้า 7 วัน'
            ]
        },
        {
            id: 3,
            title: 'เข้าชมกองถ่ายภาพยนตร์',
            titleEn: 'Movie Set Visit',
            code: 'MDW8633-123',
            expiry: '23 ก.ค. 2569',
            expiryDays: 60,
            points: 2400,
            status: 'available',
            icon: '🎬',
            image: '/images/movie_set.png',
            color: 'bg-slate-600',
            conditions: [
                'ใช้ได้เฉพาะวันที่มีการถ่ายทำ',
                'จำกัดจำนวน 20 คนต่อรอบ',
                'ห้ามถ่ายภาพหรือวิดีโอในกองถ่าย',
                'ต้องปฏิบัติตามกฎความปลอดภัยของกองถ่าย',
                'ลงทะเบียนล่วงหน้า 14 วัน'
            ]
        },
        {
            id: 4,
            title: 'รับบทตัวประกอบ',
            titleEn: 'Extra Role',
            code: 'STK7551-216',
            expiry: '29 มิ.ค. 2569',
            expiryDays: 30,
            points: 5000,
            status: 'used',
            icon: '🎭',
            image: '/images/extra.png',
            color: 'bg-gray-400',
            conditions: [
                'ต้องผ่านการคัดเลือกจากทีมงาน',
                'อายุ 18 ปีขึ้นไป',
                'พร้อมถ่ายทำตามวันเวลาที่กำหนด',
                'ไม่สามารถเลือกบทบาทได้'
            ]
        }
    ],
    ctrlg: [
        {
            id: 1,
            title: 'ส่วนลด 20% Gaming Gear',
            titleEn: '20% Gaming Gear Discount',
            code: 'CTG2024-001',
            expiry: '28 ก.พ. 2569',
            expiryDays: 30,
            points: 500,
            status: 'available',
            icon: '🎮',
            color: 'bg-purple-500',
            conditions: [
                'ใช้ได้กับสินค้าราคาปกติเท่านั้น',
                'ไม่สามารถใช้ร่วมกับโปรโมชั่นอื่น',
                'จำกัด 1 สิทธิ์ต่อ 1 ใบเสร็จ'
            ]
        },
        {
            id: 2,
            title: 'VIP Pass งาน Esports',
            titleEn: 'Esports VIP Pass',
            code: 'CTG2024-002',
            expiry: '15 ม.ค. 2569',
            expiryDays: 30,
            points: 1000,
            status: 'available',
            icon: '🏆',
            color: 'bg-indigo-500',
            conditions: [
                'ใช้ได้เฉพาะงาน CTRL G Championship 2024',
                'รวมที่นั่ง VIP และ Meet & Greet',
                'ต้องแสดง QR Code ที่จุดลงทะเบียน'
            ]
        }
    ],
    tbf: [
        {
            id: 1,
            title: 'ล่องเรือยอร์ช 1 วัน',
            titleEn: 'Yacht Day Trip',
            code: 'TBF2024-001',
            expiry: '30 มิ.ค. 2569',
            expiryDays: 90,
            points: 5000,
            status: 'available',
            icon: '⛵',
            color: 'bg-blue-600',
            conditions: [
                'จองล่วงหน้า 30 วัน',
                'รวมอาหารกลางวัน 1 มื้อ',
                'ไม่รวมค่าเครื่องดื่มแอลกอฮอล์',
                'จำกัด 2 ท่านต่อ 1 สิทธิ์'
            ]
        }
    ],
    hotel: [
        {
            id: 1,
            title: 'ห้องพักหรู 1 คืน',
            titleEn: 'Luxury Room 1 Night',
            code: 'HTL2024-001',
            expiry: '30 มิ.ย. 2569',
            expiryDays: 90,
            points: 3000,
            status: 'available',
            icon: '🏨',
            color: 'bg-slate-600',
            conditions: [
                'จองล่วงหน้า 14 วัน',
                'รวมอาหารเช้า 2 ท่าน',
                'ไม่สามารถใช้ได้ในช่วง High Season',
                'ใช้ได้เฉพาะวันจันทร์-พฤหัสบดี'
            ]
        },
        {
            id: 2,
            title: 'Spa Package 2 ชั่วโมง',
            titleEn: 'Spa Package 2 Hours',
            code: 'HTL2024-002',
            expiry: '31 มี.ค. 2569',
            expiryDays: 60,
            points: 1500,
            status: 'available',
            icon: '💆',
            color: 'bg-slate-500',
            conditions: [
                'จองล่วงหน้า 3 วัน',
                'ใช้ได้ 1 ท่านต่อ 1 สิทธิ์',
                'ไม่สามารถเปลี่ยนแปลงบริการได้'
            ]
        }
    ]
};

const VoucherWallet = () => {
    const [selectedToken, setSelectedToken] = useState(null);
    const [activeTab, setActiveTab] = useState('coupons');
    const [activeFilter, setActiveFilter] = useState('all');

    // Modal states
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [showRedeemPointsModal, setShowRedeemPointsModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [redeemedReward, setRedeemedReward] = useState(null);
    const [qrTimer, setQrTimer] = useState(60);
    const [qrRefreshTrigger, setQrRefreshTrigger] = useState(0);

    // QR / Confirmation Timer logic
    useEffect(() => {
        let interval;
        const isActive = showQRModal || showConfirmModal;

        if (isActive && qrTimer > 0) {
            interval = setInterval(() => {
                setQrTimer((prev) => prev - 1);
            }, 1000);
        } else if (showConfirmModal && qrTimer === 0) {
            // Close confirmation modal on timeout
            setShowConfirmModal(false);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [showQRModal, showConfirmModal, qrTimer]);

    useEffect(() => {
        if (showQRModal || showConfirmModal) {
            setQrTimer(60); // Reset timer when either modal opens
        }
    }, [showQRModal, showConfirmModal]);

    const qrValue = useMemo(() => {
        if (!selectedCoupon) return '';
        return JSON.stringify({
            code: selectedCoupon.code,
            title: selectedCoupon.title,
            points: selectedCoupon.points,
            timestamp: Date.now(),
            refreshId: qrRefreshTrigger
        });
    }, [selectedCoupon, qrRefreshTrigger]);

    // Mock data for point-to-voucher redemption
    const redemptionOptions = [
        {
            id: 'd50',
            title: 'ส่วนลด 50 บาท',
            desc: 'ยอดซื้อขั้นต่ำ 200 บาท',
            points: 200,
            emoji: '🎁',
            badgeText: '฿50',
            color: 'bg-pink-500'
        },
        {
            id: 'd100',
            title: 'ส่วนลด 100 บาท',
            desc: 'ยอดซื้อขั้นต่ำ 500 บาท',
            points: 400,
            emoji: '💰',
            badgeText: '฿100',
            color: 'bg-orange-500'
        },
        {
            id: 'fs',
            title: 'ฟรีค่าจัดส่ง',
            desc: 'ยอดซื้อขั้นต่ำ 300 บาท',
            points: 300,
            emoji: '🚚',
            badgeText: 'ฟรี',
            color: 'bg-blue-500'
        },
        {
            id: 'd15p',
            title: 'ส่วนลด 15%',
            desc: 'ยอดซื้อขั้นต่ำ 800 บาท',
            points: 1000,
            emoji: '⭐',
            badgeText: '15%',
            color: 'bg-amber-400'
        }
    ];

    const handleRedeemReward = (option) => {
        if (totalPoints >= option.points) {
            setRedeemedReward(option);
            setShowSuccessModal(true);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'available':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        ใช้ได้
                    </span>
                );
            case 'expired':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                        <AlertCircle className="w-3 h-3" />
                        หมดอายุ
                    </span>
                );
            case 'used':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-200 text-gray-600 text-xs font-bold rounded-full">
                        <XCircle className="w-3 h-3" />
                        ใช้แล้ว
                    </span>
                );
            default:
                return null;
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'available': return '✓ พร้อมใช้งาน';
            case 'expired': return '✗ หมดอายุ';
            case 'used': return '✗ ใช้แล้ว';
            default: return '';
        }
    };

    const handleCouponClick = (coupon) => {
        setSelectedCoupon(coupon);
        setShowDetailModal(true);
    };

    const handleRedeemClick = (e, coupon) => {
        e.stopPropagation();
        setSelectedCoupon(coupon);
        setShowConfirmModal(true);
    };

    const handleConfirmRedeem = () => {
        setShowConfirmModal(false);
        setShowQRModal(true);
    };


    const allCoupons = selectedToken ? (couponsData[selectedToken.id] || []) : [];
    const counts = {
        all: allCoupons.length,
        available: allCoupons.filter(c => c.status === 'available').length,
        used: allCoupons.filter(c => c.status === 'used').length,
        expired: allCoupons.filter(c => c.status === 'expired').length
    };

    const filteredCoupons = activeFilter === 'all'
        ? allCoupons
        : allCoupons.filter(coupon => coupon.status === activeFilter);

    const totalPoints = selectedToken ? selectedToken.balance : 0;

    // Token List View
    if (!selectedToken) {
        return (
            <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
                {/* Header */}
                <div className="mb-6">
                    <Link to="/profile" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-4">
                        <ArrowLeft className="w-5 h-5" />
                        <span>กลับ</span>
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Voucher Wallet</h1>
                            <p className="text-gray-500 text-sm">เลือก Token เพื่อดูคูปองและสิทธิพิเศษ</p>
                        </div>
                    </div>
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
                                    <p className={`font-bold text-2xl ${token.textColor}`}>{token.balance.toLocaleString()}</p>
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

    // Coupon Detail View (Thai Style)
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
                            <p className="text-white/80 text-sm">กระเป๋า {selectedToken.name}</p>
                            <p className="text-white/60 text-xs">{selectedToken.fullName}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                to="/redeem-coupon"
                                className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors"
                                title="สแกนแลกคูปอง"
                            >
                                <ScanLine className="w-6 h-6" />
                            </Link>
                            <div className="text-right">
                                <p className="text-white/80 text-sm">คะแนนสะสม</p>
                                <p className="text-3xl font-bold">{totalPoints.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-4">
                {/* Main Tabs */}
                <div className="bg-white rounded-xl p-1 flex gap-1 mb-4 shadow-sm">
                    <button
                        onClick={() => setActiveTab('coupons')}
                        className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${activeTab === 'coupons'
                            ? 'bg-blue-900 text-white'
                            : 'text-gray-500 hover:text-gray-900'
                            }`}
                    >
                        คูปอง
                    </button>
                    <button
                        onClick={() => setActiveTab('points')}
                        className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${activeTab === 'points'
                            ? 'bg-blue-900 text-white'
                            : 'text-gray-500 hover:text-gray-900'
                            }`}
                    >
                        แต้มสะสม
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${activeTab === 'history'
                            ? 'bg-blue-900 text-white'
                            : 'text-gray-500 hover:text-gray-900'
                            }`}
                    >
                        ประวัติ
                    </button>
                </div>

                {/* Redeem Points Banner */}
                {activeTab === 'coupons' && (
                    <div className="mb-4">
                        <div className="bg-gradient-to-r from-orange-400 to-orange-500 rounded-3xl p-6 shadow-lg flex items-center justify-between relative overflow-hidden group">
                            {/* Background decoration */}
                            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform"></div>

                            <div className="flex items-center gap-4 relative z-10">
                                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center p-3 shadow-inner">
                                    <div className="bg-white/30 p-2 rounded-xl">
                                        <Layers className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-xl leading-tight">แลกคะแนนเป็นคูปอง</h3>
                                    <p className="text-white/90 font-bold text-2xl">รับส่วนลดพิเศษ!</p>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowRedeemPointsModal(true)}
                                className="relative z-10 bg-white text-orange-600 px-6 py-3 rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-all hover:bg-orange-50"
                            >
                                แลกเลย
                            </button>
                        </div>
                    </div>
                )}

                {/* Filter Pills */}
                {activeTab === 'coupons' && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                        {[
                            { id: 'all', label: 'ทั้งหมด' },
                            { id: 'available', label: 'ใช้ได้' },
                            { id: 'used', label: 'ใช้แล้ว' },
                            { id: 'expired', label: 'หมดอายุ' }
                        ].map(filter => (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${activeFilter === filter.id
                                    ? 'bg-blue-900 text-white shadow-md'
                                    : 'bg-white text-slate-500 border border-slate-100 hover:border-blue-200'
                                    }`}
                            >
                                {filter.label} ({counts[filter.id]})
                            </button>
                        ))}
                    </div>
                )}

                {/* Coupons Tab */}
                {activeTab === 'coupons' && (
                    <div className="space-y-3">
                        {filteredCoupons.length === 0 ? (
                            <div className="bg-white rounded-2xl p-8 text-center">
                                <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-gray-400">ไม่พบคูปอง</h3>
                                <p className="text-gray-400 text-sm">ลองเลือกตัวกรองอื่น</p>
                            </div>
                        ) : (
                            filteredCoupons.map(coupon => (
                                <div
                                    key={coupon.id}
                                    onClick={() => handleCouponClick(coupon)}
                                    className={`rounded-xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow ${coupon.status === 'used' || coupon.status === 'expired'
                                        ? 'opacity-70'
                                        : ''
                                        }`}
                                >
                                    <div className="flex">
                                        {/* Left colored section with icon */}
                                        <div className={`${coupon.color} w-24 flex items-center justify-center text-white`}>
                                            <span className="text-4xl">{coupon.icon}</span>
                                        </div>

                                        {/* Right content section */}
                                        <div className="flex-1 bg-white p-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-gray-900 text-base leading-tight">
                                                        {coupon.title}
                                                    </h3>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        รหัส : {coupon.code}
                                                    </p>
                                                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                                                        <Clock className="w-3 h-3" />
                                                        หมดอายุ : {coupon.expiry}
                                                    </p>
                                                </div>
                                                {getStatusBadge(coupon.status)}
                                            </div>

                                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                                                {coupon.points > 0 && (
                                                    <span className="text-sm text-gray-600">
                                                        {coupon.points.toLocaleString()} คะแนน
                                                    </span>
                                                )}
                                                {coupon.status === 'available' && (
                                                    <button
                                                        onClick={(e) => handleRedeemClick(e, coupon)}
                                                        className="px-4 py-1.5 bg-blue-900 text-white text-sm font-bold rounded-lg hover:bg-blue-800 transition-colors"
                                                    >
                                                        แลก
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Points Tab */}
                {activeTab === 'points' && (
                    <div className="bg-white rounded-2xl p-6 text-center">
                        <div className={`w-20 h-20 ${selectedToken.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                            <img src={selectedToken.logo} alt={selectedToken.name} className="w-12 h-12 object-contain" />
                        </div>
                        <h3 className="text-3xl font-bold text-gray-900 mb-1">{totalPoints.toLocaleString()}</h3>
                        <p className="text-gray-500 mb-6">คะแนนสะสมทั้งหมด</p>

                        <div className="grid grid-cols-2 gap-4 text-left">
                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-1">คะแนนที่ใช้ไป</p>
                                <p className="text-xl font-bold text-gray-900">12,500</p>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-1">คะแนนที่ได้รับ</p>
                                <p className="text-xl font-bold text-green-600">+62,500</p>
                            </div>
                        </div>

                        <Link
                            to="/point-history"
                            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-900 text-white rounded-xl font-semibold hover:bg-blue-800 transition-colors"
                        >
                            <Clock className="w-4 h-4" />
                            ดูประวัติคะแนนทั้งหมด
                        </Link>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div className="space-y-3">
                        <div className="bg-white rounded-xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <Gift className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">ได้รับคะแนน</p>
                                <p className="text-xs text-gray-400">จากการลงทุน - 15 ม.ค. 2569</p>
                            </div>
                            <span className="text-green-600 font-bold">+5,000</span>
                        </div>
                        <div className="bg-white rounded-xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                <Ticket className="w-5 h-5 text-red-600" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">แลกคูปองดูหนัง</p>
                                <p className="text-xs text-gray-400">10 ม.ค. 2569</p>
                            </div>
                            <span className="text-red-600 font-bold">-100</span>
                        </div>
                        <div className="bg-white rounded-xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <Gift className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">ได้รับคะแนน</p>
                                <p className="text-xs text-gray-400">โบนัสสมาชิก - 1 ม.ค. 2569</p>
                            </div>
                            <span className="text-green-600 font-bold">+2,000</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal - Shows coupon conditions */}
            {showDetailModal && selectedCoupon && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-hidden animate-slide-up">
                        {/* Modal Header */}
                        <div className="bg-gray-50 p-4 flex items-center justify-center relative border-b">
                            <div className="text-center">
                                <div className="text-4xl mb-2">{selectedCoupon.icon}</div>
                                <h3 className="text-xl font-bold text-blue-900">{selectedCoupon.title}</h3>
                            </div>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-5 overflow-y-auto">
                            {/* Points Required */}
                            <div className="mb-4">
                                <p className="text-gray-400 text-sm">คะแนนที่ใช้:</p>
                                <p className="text-lg font-bold text-gray-900">{selectedCoupon.points.toLocaleString()} คะแนน</p>
                            </div>

                            {/* Status */}
                            <div className="mb-4">
                                <p className="text-gray-400 text-sm">สถานะ:</p>
                                <p className={`text-lg font-bold ${selectedCoupon.status === 'available' ? 'text-green-600' :
                                    selectedCoupon.status === 'used' ? 'text-gray-600' : 'text-amber-600'
                                    }`}>
                                    {getStatusText(selectedCoupon.status)}
                                </p>
                            </div>

                            {/* Expiry */}
                            <div className="mb-4">
                                <p className="text-gray-400 text-sm">วันหมดอายุ:</p>
                                <p className="text-lg font-bold text-gray-900">
                                    {selectedCoupon.expiry}
                                    <span className="text-sm text-gray-400 font-normal ml-2">
                                        (อายุคูปอง: {selectedCoupon.expiryDays} วันนับจากวันที่แลก)
                                    </span>
                                </p>
                            </div>

                            {/* Conditions */}
                            <div className="mb-6">
                                <p className="text-gray-400 text-sm mb-2">เงื่อนไขเฉพาะ :</p>
                                <ul className="space-y-2">
                                    {selectedCoupon.conditions?.map((condition, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-700">
                                            <span className="text-blue-900 mt-1">•</span>
                                            <span>{condition}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50">
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="w-full py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-colors"
                            >
                                ปิด
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && selectedCoupon && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white w-full max-w-[440px] rounded-[32px] overflow-hidden shadow-2xl relative animate-slide-up p-8 text-center">
                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">{selectedCoupon.icon}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">ยืนยันการแลก</h3>
                        <div className="text-slate-500 text-sm font-medium mb-6">
                            <p className="whitespace-nowrap overflow-hidden text-ellipsis px-2">
                                คุณต้องการแลกคูปอง <span className="font-bold text-slate-800">"{selectedCoupon.title}"</span> ใช่หรือไม่?
                            </p>

                            <div className="mt-4 flex items-center justify-center gap-2 text-blue-600">
                                <Clock className="w-4 h-4 animate-pulse" />
                                <span className="text-sm font-bold">จะปิดอัตโนมัติในอีก {qrTimer} วินาที</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 active:scale-95 transition-all text-lg"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleConfirmRedeem}
                                className="flex-1 py-4 bg-blue-900 text-white font-bold rounded-2xl hover:bg-blue-800 active:scale-95 transition-all shadow-lg shadow-blue-100 relative overflow-hidden text-lg"
                            >
                                <span className="relative z-10">ยืนยัน</span>
                                <div
                                    className="absolute bottom-0 left-0 h-1 bg-white/30 transition-all duration-1000 ease-linear"
                                    style={{ width: `${(qrTimer / 60) * 100}%` }}
                                ></div>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QR Code Modal */}
            {showQRModal && selectedCoupon && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-hidden animate-slide-up">
                        {/* Modal Header */}
                        <div className="bg-slate-700 text-white p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{selectedCoupon.icon}</span>
                                <div>
                                    <h3 className="font-bold">{selectedCoupon.title}</h3>
                                    <p className="text-sm text-white/70">แสดง QR ให้พนักงานสแกน</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowQRModal(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* QR Code Display */}
                        <div className="p-6 relative group/qr">
                            {/* Brightness Simulation Glow */}
                            <div className="absolute inset-0 bg-white/40 blur-[80px] rounded-full scale-75 opacity-0 group-hover/qr:opacity-100 transition-opacity"></div>

                            <div className="bg-white rounded-[40px] p-8 text-center relative z-10 shadow-sm border border-slate-100">
                                <div className="bg-white p-6 rounded-3xl inline-block shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-50 relative group">
                                    {qrValue && (
                                        <QRCodeSVG
                                            value={qrValue}
                                            size={220}
                                            level="H"
                                            includeMargin={true}
                                            className={`transition-all duration-500 ${qrTimer === 0 ? 'opacity-20 blur-sm scale-95' : 'animate-fade-in'}`}
                                        />
                                    )}

                                    {/* Expiration Overlay */}
                                    {qrTimer === 0 && (
                                        <div className="absolute inset-0 bg-white/40 flex items-center justify-center rounded-3xl animate-fade-in backdrop-blur-[2px]">
                                            <div className="bg-white p-6 rounded-[32px] shadow-2xl border border-slate-100 flex flex-col items-center animate-slide-up">
                                                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                                                    <AlertCircle className="w-8 h-8 text-red-500 animate-pulse" />
                                                </div>
                                                <h4 className="font-black text-slate-900 text-xl mb-1">QR หมดอายุแล้ว</h4>
                                                <p className="text-slate-500 text-sm mb-6">ความปลอดภัยสูง: กรุณารีเฟรช</p>
                                                <button
                                                    onClick={() => {
                                                        setQrRefreshTrigger(prev => prev + 1);
                                                        setQrTimer(60);
                                                    }}
                                                    className="px-8 py-3 bg-blue-900 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-800 active:scale-95 transition-all flex items-center gap-2"
                                                >
                                                    <Sparkles className="w-5 h-5" />
                                                    สร้าง QR ใหม่
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {qrTimer > 0 && qrTimer < 5 && (
                                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-xl animate-fade-in">
                                            <div className="text-center">
                                                {/* Loading/Refreshing state */}
                                                <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                                <p className="text-xs font-bold text-blue-900">กำลังรีเฟรช...</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 mt-4">รหัสคูปอง: {selectedCoupon.code}</p>

                                {/* Countdown Timer Display */}
                                <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center gap-2">
                                    <div className="flex items-center gap-2 text-slate-800">
                                        <Clock className={`w-5 h-5 ${qrTimer < 10 ? 'text-red-500 animate-pulse' : 'text-blue-600'}`} />
                                        <span className={`text-2xl font-black ${qrTimer === 0 ? 'text-red-500' : qrTimer < 10 ? 'text-red-500' : 'text-slate-900'}`}>
                                            {qrTimer === 0 ? "EXPIRED" : `${qrTimer}s`}
                                        </span>
                                    </div>
                                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                                        <div
                                            className={`h-full transition-all duration-1000 ease-linear ${qrTimer < 10 ? 'bg-red-500' : 'bg-blue-600'}`}
                                            style={{ width: `${(qrTimer / 60) * 100}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-slate-400 font-medium mt-1 italic flex items-center gap-1">
                                        {qrTimer === 0 ? "Please refresh to continue" : "Scan failed? QR code resets every 60 seconds"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50">
                            <button
                                onClick={() => setShowQRModal(false)}
                                className="w-full py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
                            >
                                ปิด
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

            {/* Redeem Points Modal */}
            {showRedeemPointsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl relative animate-slide-up">
                        {/* Modal Header */}
                        <div className="px-6 pt-6 pb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">🎁</span>
                                <h3 className="text-xl font-bold text-slate-800">แลกคะแนน</h3>
                            </div>
                            <button
                                onClick={() => setShowRedeemPointsModal(false)}
                                className="w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-400 rounded-full hover:bg-slate-200 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-6 pb-6 overflow-y-auto max-h-[70vh]">
                            {/* Points Header */}
                            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 text-center mb-6 shadow-sm">
                                <p className="text-xs text-slate-500 font-medium mb-1">คะแนนที่มี</p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-5xl font-black text-slate-900">{totalPoints.toLocaleString()}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">พ้อยท์</p>
                            </div>

                            {/* Section Title */}
                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-xl">🎁</span>
                                <h4 className="font-bold text-slate-800">เลือกคูปองที่ต้องการแลก</h4>
                            </div>

                            {/* Redemption Options */}
                            <div className="space-y-4">
                                {redemptionOptions.map(option => (
                                    <div key={option.id} className="bg-slate-50 rounded-[32px] overflow-hidden flex items-stretch border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                        {/* Left Side Section */}
                                        <div className={`w-24 ${option.color} flex flex-col items-center justify-center text-white p-3`}>
                                            <span className="text-2xl mb-1">{option.emoji}</span>
                                            <span className="font-black text-lg tracking-tight">{option.badgeText}</span>
                                        </div>

                                        {/* Content Section */}
                                        <div className="flex-1 p-4 pl-5 flex items-center justify-between">
                                            <div>
                                                <h4 className="font-bold text-slate-800 text-base">{option.title}</h4>
                                                <p className="text-[11px] text-slate-400 font-medium mb-2">{option.desc}</p>
                                                <div className="flex items-center gap-1">
                                                    <span className="text-orange-600">💰</span>
                                                    <span className="text-orange-600 font-bold text-sm tracking-tight">{option.points} คะแนน</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleRedeemReward(option)}
                                                disabled={totalPoints < option.points}
                                                className={`px-6 py-2 rounded-2xl font-bold text-sm transition-all shadow-md active:scale-95 ${totalPoints >= option.points
                                                    ? 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
                                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                    }`}
                                            >
                                                แลก
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Redemption Success Modal */}
            {showSuccessModal && redeemedReward && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white w-full max-w-sm rounded-[40px] overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] relative animate-slide-up">
                        {/* Background Decoration */}
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-green-50 to-white -z-10"></div>

                        <div className="p-8 text-center">
                            {/* Success Icon */}
                            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-100 relative group">
                                <CheckCircle className="w-12 h-12 text-white animate-pulse-slow" />
                                <div className="absolute inset-0 rounded-full border-4 border-green-200 animate-ping opacity-30"></div>
                            </div>

                            <h3 className="text-3xl font-extrabold text-slate-800 mb-2">แลกคะแนนสำเร็จ!</h3>
                            <p className="text-slate-500 mb-8 px-4 leading-relaxed">
                                ยินดีด้วย! คุณได้รับ <span className="font-bold text-slate-800">"{redeemedReward.title}"</span> เรียบร้อยแล้ว สิทธิพิเศษพร้อมใช้งานในกระเป๋าของคุณ
                            </p>

                            {/* Reward Card Preview */}
                            <div className="bg-slate-50 rounded-[32px] p-6 mb-8 border border-slate-100 flex items-center gap-4 text-left">
                                <div className={`w-16 h-16 ${redeemedReward.color} rounded-2xl flex items-center justify-center text-3xl shadow-lg`}>
                                    {redeemedReward.emoji}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{redeemedReward.title}</h4>
                                    <p className="text-xs text-slate-400 font-medium">{redeemedReward.desc}</p>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    setShowRedeemPointsModal(false);
                                }}
                                className="w-full py-4 bg-green-500 text-white font-black text-lg rounded-[24px] hover:bg-green-600 active:scale-95 transition-all shadow-xl shadow-green-100"
                            >
                                ตกลง
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal Specific Animations */}
            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out;
                }
                @keyframes pulse-slow {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 2s infinite ease-in-out;
                }
            `}</style>
        </div>
    );
};

export default VoucherWallet;
