import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Star, Calculator, Gift, Sparkles } from 'lucide-react';

// Membership Tiers Configuration
const membershipTiers = [
    {
        id: 'bronze',
        name: 'Bronze',
        multiplier: 1,
        icon: '🥉',
        range: '0 - 4,999 บาท',
        color: 'bg-amber-100',
        borderColor: 'border-amber-400',
        textColor: 'text-amber-700',
        activeRing: 'ring-amber-400'
    },
    {
        id: 'silver',
        name: 'Silver',
        multiplier: 1.5,
        icon: '🥈',
        range: '5,000 - 19,999 บาท',
        color: 'bg-gray-100',
        borderColor: 'border-gray-400',
        textColor: 'text-gray-600',
        activeRing: 'ring-gray-400'
    },
    {
        id: 'gold',
        name: 'Gold',
        multiplier: 2,
        icon: '🥇',
        range: '20,000 - 49,999 บาท',
        color: 'bg-yellow-100',
        borderColor: 'border-yellow-400',
        textColor: 'text-yellow-600',
        activeRing: 'ring-yellow-400'
    },
    {
        id: 'platinum',
        name: 'Platinum',
        multiplier: 3,
        icon: '💎',
        range: '50,000+ บาท',
        color: 'bg-purple-100',
        borderColor: 'border-purple-400',
        textColor: 'text-purple-600',
        activeRing: 'ring-purple-400'
    }
];

// Available Promotions
const availablePromotions = [
    {
        id: 'double-point',
        name: 'Double Point Day',
        type: 'multiplier',
        multiplier: 2,
        bonus: 0,
        icon: '🎉',
        color: 'bg-pink-50',
        borderColor: 'border-pink-300',
        activeColor: 'bg-pink-100'
    },
    {
        id: 'birthday',
        name: 'Birthday Bonus',
        type: 'bonus',
        multiplier: 1,
        bonus: 500,
        icon: '🎂',
        color: 'bg-orange-50',
        borderColor: 'border-orange-300',
        activeColor: 'bg-orange-100'
    },
    {
        id: 'new-member',
        name: 'New Member',
        type: 'bonus',
        multiplier: 1,
        bonus: 200,
        icon: '✨',
        color: 'bg-blue-50',
        borderColor: 'border-blue-300',
        activeColor: 'bg-blue-100'
    }
];

const PointCalculator = () => {
    const [purchaseAmount, setPurchaseAmount] = useState('');
    const [selectedTier, setSelectedTier] = useState('bronze');
    const [selectedPromotions, setSelectedPromotions] = useState([]);

    // Get selected tier object
    const currentTier = useMemo(() => {
        return membershipTiers.find(t => t.id === selectedTier) || membershipTiers[0];
    }, [selectedTier]);

    // Calculate points
    const calculation = useMemo(() => {
        const amount = parseFloat(purchaseAmount) || 0;
        const basePoints = Math.floor(amount);
        const tierMultiplier = currentTier.multiplier;
        const afterTier = Math.floor(basePoints * tierMultiplier);

        let promotionMultiplier = 1;
        let promotionBonus = 0;

        selectedPromotions.forEach(promoId => {
            const promo = availablePromotions.find(p => p.id === promoId);
            if (promo) {
                if (promo.type === 'multiplier') {
                    promotionMultiplier *= promo.multiplier;
                }
                if (promo.type === 'bonus') {
                    promotionBonus += promo.bonus;
                }
            }
        });

        const afterPromoMultiplier = Math.floor(afterTier * promotionMultiplier);
        const totalPoints = afterPromoMultiplier + promotionBonus;

        return {
            basePoints,
            tierMultiplier,
            afterTier,
            promotionMultiplier,
            promotionBonus,
            totalPoints
        };
    }, [purchaseAmount, currentTier, selectedPromotions]);

    const togglePromotion = (promoId) => {
        setSelectedPromotions(prev => {
            if (prev.includes(promoId)) {
                return prev.filter(id => id !== promoId);
            }
            return [...prev, promoId];
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-6">
                <div className="max-w-2xl mx-auto">
                    <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                        <span>กลับหน้าหลัก</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg">
                            <Star className="w-7 h-7 text-yellow-800" fill="currentColor" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">ระบบคะแนนสะสม</h1>
                            <p className="text-white/70 text-sm">คำนวณและจัดการคะแนนสะสมอัตโนมัติ</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6">
                {/* Membership Tier Cards */}
                <div className="grid grid-cols-4 gap-2 mb-6">
                    {membershipTiers.map((tier) => (
                        <button
                            key={tier.id}
                            onClick={() => setSelectedTier(tier.id)}
                            className={`relative bg-white rounded-2xl p-3 text-center transition-all duration-200 border-2 ${selectedTier === tier.id
                                    ? `${tier.borderColor} ring-2 ${tier.activeRing} ring-offset-2`
                                    : 'border-transparent hover:border-gray-200'
                                }`}
                        >
                            <div className="text-3xl mb-1">{tier.icon}</div>
                            <h3 className="font-bold text-gray-800 text-sm">{tier.name}</h3>
                            <p className="text-xs text-gray-500">{tier.multiplier}x คะแนน</p>
                            <p className={`text-[10px] ${tier.textColor} mt-1 font-medium leading-tight`}>{tier.range}</p>
                        </button>
                    ))}
                </div>

                {/* Calculator Card */}
                <div className="bg-white rounded-3xl shadow-sm overflow-hidden mb-6">
                    {/* Input Section */}
                    <div className="p-6">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
                                <Calculator className="w-5 h-5 text-violet-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800">คำนวณคะแนน</h2>
                        </div>

                        {/* Purchase Amount */}
                        <div className="mb-5">
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                ยอดซื้อสินค้า
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={purchaseAmount}
                                    onChange={(e) => setPurchaseAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-2xl font-bold text-gray-800 focus:outline-none focus:border-violet-400 focus:bg-white transition-all"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                                    บาท
                                </span>
                            </div>
                        </div>

                        {/* Tier Selection */}
                        <div className="mb-5">
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                ระดับสมาชิก
                            </label>
                            <select
                                value={selectedTier}
                                onChange={(e) => setSelectedTier(e.target.value)}
                                className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg font-medium text-gray-800 focus:outline-none focus:border-violet-400 focus:bg-white transition-all appearance-none cursor-pointer"
                            >
                                {membershipTiers.map(tier => (
                                    <option key={tier.id} value={tier.id}>
                                        {tier.icon} {tier.name} ({tier.multiplier}x)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Promotions */}
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-3">
                                โปรโมชั่นพิเศษ
                            </label>
                            <div className="space-y-2">
                                {availablePromotions.map(promo => (
                                    <label
                                        key={promo.id}
                                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedPromotions.includes(promo.id)
                                                ? `${promo.activeColor} ${promo.borderColor}`
                                                : `${promo.color} border-transparent hover:border-gray-200`
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedPromotions.includes(promo.id)}
                                            onChange={() => togglePromotion(promo.id)}
                                            className="w-5 h-5 rounded-lg border-gray-300 text-violet-600 focus:ring-violet-500"
                                        />
                                        <span className="text-2xl">{promo.icon}</span>
                                        <span className="font-medium text-gray-800">
                                            {promo.name} {promo.type === 'multiplier' ? `(x${promo.multiplier})` : `(+${promo.bonus})`}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Result Section */}
                    <div className="bg-gradient-to-br from-violet-600 to-purple-700 p-6 text-white">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Gift className="w-5 h-5" />
                            ผลการคำนวณ
                        </h3>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white/20">
                                <span className="text-white/80">คะแนนพื้นฐาน</span>
                                <span className="font-bold text-lg">{calculation.basePoints.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/20">
                                <span className="text-white/80">ตัวคูณระดับสมาชิก</span>
                                <span className="font-bold text-lg text-yellow-300">x{calculation.tierMultiplier}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/20">
                                <span className="text-white/80">โบนัสโปรโมชั่น</span>
                                <span className="font-bold text-lg text-green-300">+{calculation.promotionBonus.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/20">
                                <span className="text-white/80">ตัวคูณโปรโมชั่น</span>
                                <span className="font-bold text-lg text-yellow-300">x{calculation.promotionMultiplier}</span>
                            </div>
                        </div>

                        {/* Total */}
                        <div className="mt-6 pt-6 border-t border-white/30 text-center">
                            <p className="text-white/70 text-sm mb-2">คะแนนที่ได้รับทั้งหมด</p>
                            <div className="relative inline-block">
                                <p className="text-5xl font-black">
                                    {calculation.totalPoints.toLocaleString()}
                                </p>
                                {calculation.totalPoints > 0 && (
                                    <Sparkles className="absolute -top-2 -right-6 w-6 h-6 text-yellow-300 animate-pulse" />
                                )}
                            </div>
                            <p className="text-white/60 text-sm mt-1">คะแนน</p>
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-white rounded-2xl p-4">
                        <h3 className="font-bold text-gray-800 mb-2 text-sm">💡 วิธีคำนวณ</h3>
                        <ul className="text-xs text-gray-500 space-y-1">
                            <li>• 1 บาท = 1 คะแนน</li>
                            <li>• คะแนน x ตัวคูณสมาชิก</li>
                            <li>• + โบนัสโปรโมชั่น</li>
                        </ul>
                    </div>
                    <div className="bg-white rounded-2xl p-4">
                        <h3 className="font-bold text-gray-800 mb-2 text-sm">🎁 สิทธิประโยชน์</h3>
                        <ul className="text-xs text-gray-500 space-y-1">
                            <li>• แลกคูปองส่วนลด</li>
                            <li>• อัพเกรดสมาชิกอัตโนมัติ</li>
                            <li>• โบนัสวันเกิด</li>
                        </ul>
                    </div>
                </div>

                {/* Quick Link */}
                <div className="text-center">
                    <Link
                        to="/point-history"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-white text-violet-600 rounded-2xl font-semibold hover:bg-violet-50 transition-all border border-violet-200"
                    >
                        📊 ประวัติคะแนน
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PointCalculator;
