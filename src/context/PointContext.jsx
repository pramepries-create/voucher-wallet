import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
    calculatePurchasePoints,
    calculateActivityPoints,
    validatePointBalance,
    getExpiringPoints,
    deductPointsFIFO,
    createTransaction,
    calculateExpiryDate,
    formatThaiDate,
    getActivePromotionsList,
    POINT_TRANSACTION_TYPES
} from '../utils/pointSystem';

// Initial mock data for points
const initialPointBatches = [
    {
        id: 'pb-1',
        amount: 20000,
        source: 'Investment Reward - Gold Tier',
        sourceTh: 'รางวัลการลงทุน - Gold Tier',
        earnedDate: '2025-07-15',
        expiryDate: '2026-07-15',
        status: 'active'
    },
    {
        id: 'pb-2',
        amount: 15000,
        source: 'Film Production Bonus',
        sourceTh: 'โบนัสจากการผลิตหนัง',
        earnedDate: '2025-08-20',
        expiryDate: '2026-08-20',
        status: 'active'
    },
    {
        id: 'pb-3',
        amount: 10000,
        source: 'Referral Bonus',
        sourceTh: 'โบนัสแนะนำเพื่อน',
        earnedDate: '2025-09-10',
        expiryDate: '2026-09-10',
        status: 'active'
    },
    {
        id: 'pb-4',
        amount: 5000,
        source: 'Limited Time Promotion',
        sourceTh: 'โปรโมชั่นพิเศษ',
        earnedDate: '2025-12-01',
        expiryDate: '2026-02-28',
        status: 'active'
    }
];

const initialTransactions = [
    {
        id: 'txn-1',
        type: 'earn_purchase',
        amount: 200,
        description: 'ซื้อบัตรหนัง Bad Genius 2',
        descriptionEn: 'Movie ticket purchase - Bad Genius 2',
        icon: '🛒',
        color: 'text-green-600',
        date: '2026-01-25T14:30:00Z',
        dateFormatted: '25 ม.ค. 2569',
        promotionId: 'double-jan-2569',
        category: 'movie'
    },
    {
        id: 'txn-2',
        type: 'redeem_voucher',
        amount: -100,
        description: 'แลกคูปองดูหนังฟรี',
        descriptionEn: 'Redeemed free movie voucher',
        icon: '🎫',
        color: 'text-red-600',
        date: '2026-01-25T12:00:00Z',
        dateFormatted: '25 ม.ค. 2569',
        reference: 'VCH-HA80-13W1'
    },
    {
        id: 'txn-3',
        type: 'earn_activity',
        amount: 10,
        description: 'Daily Login',
        descriptionEn: 'Daily Login Reward',
        icon: '🎯',
        color: 'text-green-600',
        date: '2026-01-25T09:00:00Z',
        dateFormatted: '25 ม.ค. 2569'
    },
    {
        id: 'txn-4',
        type: 'earn_bonus',
        amount: 500,
        description: 'โบนัสปีใหม่',
        descriptionEn: 'New Year Bonus',
        icon: '🎁',
        color: 'text-green-600',
        date: '2026-01-01T00:00:00Z',
        dateFormatted: '1 ม.ค. 2569',
        promotionId: 'bonus-500-newyear'
    },
    {
        id: 'txn-5',
        type: 'earn_referral',
        amount: 500,
        description: 'แนะนำเพื่อน: สมชาย',
        descriptionEn: 'Referral: Somchai',
        icon: '👥',
        color: 'text-green-600',
        date: '2025-12-20T15:00:00Z',
        dateFormatted: '20 ธ.ค. 2568'
    }
];

// Create context
const PointContext = createContext(null);

// Provider component
export const PointProvider = ({ children }) => {
    const [pointBatches, setPointBatches] = useState(initialPointBatches);
    const [transactions, setTransactions] = useState(initialTransactions);
    const [todayActivityCount, setTodayActivityCount] = useState({});
    const [totalActivityCount, setTotalActivityCount] = useState({
        profileComplete: 1 // Already completed
    });

    // Calculate total balance from active batches
    const balance = useMemo(() => {
        return pointBatches
            .filter(b => b.status === 'active' && new Date(b.expiryDate) > new Date())
            .reduce((sum, b) => sum + b.amount, 0);
    }, [pointBatches]);

    // Get points earned this month
    const monthlyEarned = useMemo(() => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return transactions
            .filter(t => t.amount > 0 && new Date(t.date) >= monthStart)
            .reduce((sum, t) => sum + t.amount, 0);
    }, [transactions]);

    // Get points spent this month
    const monthlySpent = useMemo(() => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return Math.abs(
            transactions
                .filter(t => t.amount < 0 && new Date(t.date) >= monthStart)
                .reduce((sum, t) => sum + t.amount, 0)
        );
    }, [transactions]);

    // Get expiring points
    const expiringPoints = useMemo(() => {
        return getExpiringPoints(pointBatches);
    }, [pointBatches]);

    // Earn points from purchase
    const earnFromPurchase = useCallback((amount, category = 'default') => {
        const result = calculatePurchasePoints(amount, category);

        if (result.totalPoints > 0) {
            const now = new Date();
            const expiryDate = calculateExpiryDate(now);

            // Create new batch
            const newBatch = {
                id: `pb-${Date.now()}`,
                amount: result.totalPoints,
                source: `Purchase - ${category}`,
                sourceTh: `ซื้อสินค้า - ${category}`,
                earnedDate: now.toISOString().split('T')[0],
                expiryDate: expiryDate.toISOString().split('T')[0],
                status: 'active'
            };

            setPointBatches(prev => [...prev, newBatch]);

            // Create transaction
            const txn = createTransaction({
                type: POINT_TRANSACTION_TYPES.EARN_PURCHASE,
                amount: result.totalPoints,
                description: `ซื้อสินค้า ${amount.toLocaleString()} บาท`,
                descriptionEn: `Purchase ${amount.toLocaleString()} THB`,
                category,
                promotionId: result.appliedPromotions[0]?.id || null
            });

            setTransactions(prev => [txn, ...prev]);
        }

        return result;
    }, []);

    // Earn points from activity
    const earnFromActivity = useCallback((activityType) => {
        const userData = { todayActivityCount, totalActivityCount };
        const result = calculateActivityPoints(activityType, userData);

        if (result.canEarn && result.points > 0) {
            const now = new Date();
            const expiryDate = calculateExpiryDate(now);

            // Create new batch
            const newBatch = {
                id: `pb-${Date.now()}`,
                amount: result.points,
                source: `Activity - ${activityType}`,
                sourceTh: `กิจกรรม - ${activityType}`,
                earnedDate: now.toISOString().split('T')[0],
                expiryDate: expiryDate.toISOString().split('T')[0],
                status: 'active'
            };

            setPointBatches(prev => [...prev, newBatch]);

            // Update activity counts
            setTodayActivityCount(prev => ({
                ...prev,
                [activityType]: (prev[activityType] || 0) + 1
            }));
            setTotalActivityCount(prev => ({
                ...prev,
                [activityType]: (prev[activityType] || 0) + 1
            }));

            // Create transaction
            const txn = createTransaction({
                type: POINT_TRANSACTION_TYPES.EARN_ACTIVITY,
                amount: result.points,
                description: activityType,
                descriptionEn: activityType
            });

            setTransactions(prev => [txn, ...prev]);
        }

        return result;
    }, [todayActivityCount, totalActivityCount]);

    // Redeem points
    const redeemPoints = useCallback((amount, reason, reference = null) => {
        const validation = validatePointBalance(balance, amount);

        if (!validation.canRedeem) {
            return { success: false, ...validation };
        }

        const deductResult = deductPointsFIFO(pointBatches, amount);

        if (deductResult.success) {
            setPointBatches(deductResult.updatedBatches);

            // Create transaction
            const txn = createTransaction({
                type: POINT_TRANSACTION_TYPES.REDEEM_VOUCHER,
                amount,
                description: reason,
                descriptionEn: reason,
                reference
            });

            setTransactions(prev => [txn, ...prev]);
        }

        return deductResult;
    }, [balance, pointBatches]);

    // Get filtered transactions
    const getTransactions = useCallback((filter = 'all') => {
        if (filter === 'all') return transactions;
        if (filter === 'earned') return transactions.filter(t => t.amount > 0);
        if (filter === 'spent') return transactions.filter(t => t.amount < 0);
        if (filter === 'expired') return transactions.filter(t => t.type === 'expire');
        return transactions.filter(t => t.type === filter);
    }, [transactions]);

    // Get active promotions
    const activePromotions = useMemo(() => getActivePromotionsList(), []);

    const value = {
        // State
        balance,
        pointBatches,
        transactions,
        monthlyEarned,
        monthlySpent,
        expiringPoints,
        activePromotions,

        // Actions
        earnFromPurchase,
        earnFromActivity,
        redeemPoints,
        getTransactions,
        validatePointBalance: (amount) => validatePointBalance(balance, amount)
    };

    return (
        <PointContext.Provider value={value}>
            {children}
        </PointContext.Provider>
    );
};

// Custom hook
export const usePoints = () => {
    const context = useContext(PointContext);
    if (!context) {
        throw new Error('usePoints must be used within a PointProvider');
    }
    return context;
};

export default PointContext;
