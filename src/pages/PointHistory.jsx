import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft, TrendingUp, TrendingDown, Clock, Gift, Sparkles, Filter,
    ChevronRight, AlertTriangle, Calendar, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { usePoints } from '../context/PointContext';
import { transactionTypeLabels, formatThaiDate } from '../utils/pointSystem';

const PointHistory = () => {
    const {
        balance,
        monthlyEarned,
        monthlySpent,
        expiringPoints,
        activePromotions,
        getTransactions
    } = usePoints();

    const [activeFilter, setActiveFilter] = useState('all');

    const transactions = getTransactions(activeFilter);

    const filters = [
        { id: 'all', label: 'ทั้งหมด' },
        { id: 'earned', label: 'ได้รับ' },
        { id: 'spent', label: 'ใช้ไป' },
        { id: 'expired', label: 'หมดอายุ' }
    ];

    const totalExpiringPoints = expiringPoints.reduce((sum, b) => sum + b.amount, 0);
    const nearestExpiry = expiringPoints[0];

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-6">
                <div className="max-w-4xl mx-auto">
                    <Link to="/voucher-wallet" className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-4">
                        <ArrowLeft className="w-5 h-5" />
                        <span>กลับ</span>
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-bold flex items-center gap-2">
                                <Gift className="w-5 h-5" />
                                ประวัติคะแนน
                            </h1>
                            <p className="text-white/70 text-sm">Point History</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-4">
                {/* Summary Card */}
                <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
                    <div className="text-center mb-4">
                        <p className="text-gray-500 text-sm mb-1">คะแนนสะสมทั้งหมด</p>
                        <p className="text-4xl font-bold text-gray-900">{balance.toLocaleString()}</p>
                        <p className="text-gray-400 text-xs">คะแนน</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingUp className="w-4 h-4 text-green-600" />
                                <span className="text-xs text-gray-500">ได้รับเดือนนี้</span>
                            </div>
                            <p className="text-xl font-bold text-green-600">+{monthlyEarned.toLocaleString()}</p>
                        </div>
                        <div className="bg-red-50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingDown className="w-4 h-4 text-red-600" />
                                <span className="text-xs text-gray-500">ใช้ไปเดือนนี้</span>
                            </div>
                            <p className="text-xl font-bold text-red-600">-{monthlySpent.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Expiry Warning */}
                {totalExpiringPoints > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1">
                            <p className="font-medium text-amber-800">
                                คะแนน {totalExpiringPoints.toLocaleString()} จะหมดอายุ
                            </p>
                            {nearestExpiry && (
                                <p className="text-sm text-amber-600">
                                    {nearestExpiry.amount.toLocaleString()} คะแนน หมดอายุใน {nearestExpiry.daysRemaining} วัน
                                </p>
                            )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-amber-400" />
                    </div>
                )}

                {/* Active Promotions */}
                {activePromotions.length > 0 && (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-4 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-5 h-5 text-purple-600" />
                            <span className="font-black text-lg text-slate-900">โปรโมชั่นที่ใช้งานได้</span>
                        </div>
                        <div className="space-y-2">
                            {activePromotions.slice(0, 2).map(promo => (
                                <div key={promo.id} className="bg-white/80 rounded-lg px-3 py-2 shadow-sm">
                                    <p className="font-bold text-sm text-black">{promo.name}</p>
                                    <p className="text-xs text-slate-700 font-medium">{promo.description}</p>
                                    <p className="text-xs text-slate-500 mt-1 font-bold">
                                        ถึง {formatThaiDate(promo.validUntil)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                    {filters.map(filter => (
                        <button
                            key={filter.id}
                            onClick={() => setActiveFilter(filter.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeFilter === filter.id
                                ? 'bg-blue-900 text-white'
                                : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
                                }`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                {/* Transaction List */}
                <div className="space-y-2">
                    {transactions.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center">
                            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-400">ไม่มีรายการ</h3>
                            <p className="text-gray-400 text-sm">ยังไม่มีธุรกรรมในหมวดนี้</p>
                        </div>
                    ) : (
                        transactions.map(txn => {
                            const typeInfo = transactionTypeLabels[txn.type] || {};
                            const isEarn = txn.amount > 0;

                            return (
                                <div
                                    key={txn.id}
                                    className="bg-white rounded-xl p-4 flex items-center gap-4 shadow-sm"
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isEarn ? 'bg-green-100' : 'bg-red-100'
                                        }`}>
                                        <span className="text-2xl">{txn.icon || typeInfo.icon}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 truncate">
                                            {txn.description}
                                        </p>
                                        <p className="text-xs text-gray-400 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {txn.dateFormatted}
                                            {txn.promotionId && (
                                                <span className="ml-2 px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                                                    โปรโมชั่น
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold text-lg flex items-center gap-1 ${isEarn ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            {isEarn ? (
                                                <ArrowUpRight className="w-4 h-4" />
                                            ) : (
                                                <ArrowDownRight className="w-4 h-4" />
                                            )}
                                            {isEarn ? '+' : ''}{txn.amount.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-gray-400">คะแนน</p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Load More (mock) */}
                {transactions.length > 0 && (
                    <div className="text-center mt-4">
                        <button className="text-blue-600 text-sm font-medium hover:underline">
                            ดูเพิ่มเติม
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PointHistory;
