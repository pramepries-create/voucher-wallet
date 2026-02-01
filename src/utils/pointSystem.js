// ============================================
// POINT SYSTEM - Reward Point Logic Utilities
// ============================================

// =============================================
// POINT EARNING RULES
// =============================================

export const pointEarningRules = {
    purchase: {
        baseRate: 1,        // 1 THB = 1 point
        minPurchase: 100,   // Minimum purchase to earn points
        categories: {
            movie: 2,           // Movie purchases x2
            merchandise: 1.5,   // Merchandise x1.5
            event: 3,           // Events x3
            food: 1,            // Food x1
            default: 1
        }
    },
    activities: {
        dailyLogin: { points: 10, limit: 1, period: 'day' },
        profileComplete: { points: 100, limit: 1, period: 'once' },
        referFriend: { points: 500, limit: null, period: 'unlimited' },
        socialShare: { points: 25, limit: 3, period: 'day' },
        reviewSubmit: { points: 50, limit: 5, period: 'day' },
        surveyComplete: { points: 100, limit: null, period: 'per-survey' },
        watchMovie: { points: 30, limit: null, period: 'per-movie' },
        attendEvent: { points: 200, limit: null, period: 'per-event' }
    }
};

// =============================================
// ACTIVE PROMOTIONS
// =============================================

export const activePromotions = [
    {
        id: 'double-jan-2569',
        type: 'double',
        name: 'Double Points มกราคม',
        nameEn: 'Double Points January',
        multiplier: 2,
        description: 'รับแต้ม 2 เท่าจากทุกการซื้อ',
        validFrom: '2026-01-01',
        validUntil: '2026-01-31',
        categories: ['all'],
        isActive: true
    },
    {
        id: 'bonus-500-newyear',
        type: 'bonus',
        name: 'โบนัสปีใหม่ 500 แต้ม',
        nameEn: 'New Year Bonus 500 Points',
        bonusAmount: 500,
        minSpend: 5000,
        description: 'รับโบนัส 500 แต้มเมื่อซื้อครบ 5,000 บาท',
        validFrom: '2026-01-01',
        validUntil: '2026-02-15',
        isActive: true
    },
    {
        id: 'movie-triple',
        type: 'multiplier',
        name: 'Movie Triple Points',
        nameEn: 'Movie Triple Points',
        multiplier: 3,
        description: 'รับแต้ม 3 เท่าจากการซื้อบัตรหนัง',
        validFrom: '2026-01-20',
        validUntil: '2026-02-28',
        categories: ['movie'],
        isActive: true
    }
];

// =============================================
// TRANSACTION TYPES
// =============================================

export const POINT_TRANSACTION_TYPES = {
    EARN_PURCHASE: 'earn_purchase',
    EARN_ACTIVITY: 'earn_activity',
    EARN_BONUS: 'earn_bonus',
    EARN_REFERRAL: 'earn_referral',
    EARN_PROMOTION: 'earn_promotion',
    REDEEM_VOUCHER: 'redeem_voucher',
    REDEEM_PRODUCT: 'redeem_product',
    EXPIRE: 'expire',
    ADJUST_ADD: 'adjust_add',
    ADJUST_DEDUCT: 'adjust_deduct',
    TRANSFER_IN: 'transfer_in',
    TRANSFER_OUT: 'transfer_out'
};

export const transactionTypeLabels = {
    earn_purchase: { th: 'ได้รับจากการซื้อ', en: 'Purchase Reward', icon: '🛒', color: 'text-green-600' },
    earn_activity: { th: 'ได้รับจากกิจกรรม', en: 'Activity Reward', icon: '🎯', color: 'text-green-600' },
    earn_bonus: { th: 'โบนัสพิเศษ', en: 'Bonus', icon: '🎁', color: 'text-green-600' },
    earn_referral: { th: 'แนะนำเพื่อน', en: 'Referral Bonus', icon: '👥', color: 'text-green-600' },
    earn_promotion: { th: 'โปรโมชั่น', en: 'Promotion', icon: '✨', color: 'text-green-600' },
    redeem_voucher: { th: 'แลกคูปอง', en: 'Voucher Redemption', icon: '🎫', color: 'text-red-600' },
    redeem_product: { th: 'แลกสินค้า', en: 'Product Redemption', icon: '📦', color: 'text-red-600' },
    expire: { th: 'หมดอายุ', en: 'Expired', icon: '⏰', color: 'text-gray-500' },
    adjust_add: { th: 'ปรับเพิ่ม', en: 'Adjustment (Add)', icon: '➕', color: 'text-blue-600' },
    adjust_deduct: { th: 'ปรับลด', en: 'Adjustment (Deduct)', icon: '➖', color: 'text-orange-600' },
    transfer_in: { th: 'โอนเข้า', en: 'Transfer In', icon: '📥', color: 'text-green-600' },
    transfer_out: { th: 'โอนออก', en: 'Transfer Out', icon: '📤', color: 'text-red-600' }
};

// =============================================
// POINT EXPIRY SETTINGS
// =============================================

export const expirySettings = {
    defaultExpiryMonths: 12,    // Points expire after 12 months
    warningDays: 30,            // Warn 30 days before expiry
    useFIFO: true               // Use First In First Out when deducting
};

// =============================================
// POINT CALCULATION FUNCTIONS
// =============================================

/**
 * Calculate points earned from a purchase
 * @param {number} amount - Purchase amount in THB
 * @param {string} category - Purchase category (movie, merchandise, event, etc.)
 * @param {string|null} promotionCode - Optional promotion code
 * @returns {Object} { basePoints, multiplierPoints, bonusPoints, totalPoints, appliedPromotions }
 */
export const calculatePurchasePoints = (amount, category = 'default', promotionCode = null) => {
    const { baseRate, minPurchase, categories } = pointEarningRules.purchase;

    // Check minimum purchase
    if (amount < minPurchase) {
        return {
            basePoints: 0,
            multiplierPoints: 0,
            bonusPoints: 0,
            totalPoints: 0,
            appliedPromotions: [],
            message: `ยอดซื้อขั้นต่ำ ${minPurchase} บาท เพื่อรับคะแนน`
        };
    }

    // Calculate base points
    const categoryMultiplier = categories[category] || categories.default;
    const basePoints = Math.floor(amount * baseRate);
    let multiplierPoints = Math.floor(basePoints * categoryMultiplier);
    let bonusPoints = 0;
    const appliedPromotions = [];

    // Apply active promotions
    const now = new Date();
    activePromotions.forEach(promo => {
        if (!promo.isActive) return;

        const validFrom = new Date(promo.validFrom);
        const validUntil = new Date(promo.validUntil);

        if (now < validFrom || now > validUntil) return;

        // Check category restriction
        if (promo.categories && !promo.categories.includes('all') && !promo.categories.includes(category)) {
            return;
        }

        if (promo.type === 'double' || promo.type === 'multiplier') {
            multiplierPoints = Math.floor(multiplierPoints * promo.multiplier);
            appliedPromotions.push({
                id: promo.id,
                name: promo.name,
                type: promo.type,
                multiplier: promo.multiplier
            });
        }

        if (promo.type === 'bonus' && amount >= promo.minSpend) {
            bonusPoints += promo.bonusAmount;
            appliedPromotions.push({
                id: promo.id,
                name: promo.name,
                type: promo.type,
                bonus: promo.bonusAmount
            });
        }
    });

    const totalPoints = multiplierPoints + bonusPoints;

    return {
        basePoints,
        multiplierPoints,
        bonusPoints,
        totalPoints,
        appliedPromotions,
        breakdown: {
            purchase: amount,
            category,
            categoryMultiplier
        }
    };
};

/**
 * Calculate points earned from an activity
 * @param {string} activityType - Type of activity
 * @param {Object} userData - User data including activity history
 * @returns {Object} { points, canEarn, message }
 */
export const calculateActivityPoints = (activityType, userData = {}) => {
    const activity = pointEarningRules.activities[activityType];

    if (!activity) {
        return { points: 0, canEarn: false, message: 'กิจกรรมไม่ถูกต้อง' };
    }

    // Check limits
    const activityCount = userData.todayActivityCount?.[activityType] || 0;
    const totalActivityCount = userData.totalActivityCount?.[activityType] || 0;

    if (activity.period === 'once' && totalActivityCount >= 1) {
        return { points: 0, canEarn: false, message: 'ใช้สิทธิ์แล้ว' };
    }

    if (activity.period === 'day' && activity.limit && activityCount >= activity.limit) {
        return { points: 0, canEarn: false, message: `ครบ ${activity.limit} ครั้งต่อวันแล้ว` };
    }

    return {
        points: activity.points,
        canEarn: true,
        remaining: activity.limit ? activity.limit - activityCount - 1 : null,
        message: `ได้รับ ${activity.points} คะแนน`
    };
};

/**
 * Validate if user has enough points for redemption
 * @param {number} currentBalance - User's current point balance
 * @param {number} requiredPoints - Points required for redemption
 * @returns {Object} { canRedeem, message, shortage }
 */
export const validatePointBalance = (currentBalance, requiredPoints) => {
    if (currentBalance >= requiredPoints) {
        return {
            canRedeem: true,
            message: 'มีคะแนนเพียงพอ',
            shortage: 0,
            remaining: currentBalance - requiredPoints
        };
    }

    return {
        canRedeem: false,
        message: `คะแนนไม่เพียงพอ ขาดอีก ${(requiredPoints - currentBalance).toLocaleString()} คะแนน`,
        shortage: requiredPoints - currentBalance,
        remaining: 0
    };
};

/**
 * Get points that are expiring soon
 * @param {Array} pointBatches - Array of point batches with expiryDate
 * @param {number} daysThreshold - Days threshold for warning (default: 30)
 * @returns {Array} Array of expiring batches with days remaining
 */
export const getExpiringPoints = (pointBatches, daysThreshold = expirySettings.warningDays) => {
    const now = new Date();
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    return pointBatches
        .filter(batch => {
            if (batch.status === 'used' || batch.status === 'expired') return false;
            const expiryDate = new Date(batch.expiryDate);
            return expiryDate > now && expiryDate <= thresholdDate;
        })
        .map(batch => {
            const expiryDate = new Date(batch.expiryDate);
            const daysRemaining = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
            return {
                ...batch,
                daysRemaining
            };
        })
        .sort((a, b) => a.daysRemaining - b.daysRemaining);
};

/**
 * Process point deduction using FIFO method
 * @param {Array} pointBatches - Array of point batches sorted by earnedDate
 * @param {number} amount - Amount of points to deduct
 * @returns {Object} { success, updatedBatches, deductedFrom, message }
 */
export const deductPointsFIFO = (pointBatches, amount) => {
    const activeBatches = pointBatches
        .filter(b => b.status === 'active' && new Date(b.expiryDate) > new Date())
        .sort((a, b) => new Date(a.earnedDate) - new Date(b.earnedDate));

    const totalAvailable = activeBatches.reduce((sum, b) => sum + b.amount, 0);

    if (totalAvailable < amount) {
        return {
            success: false,
            message: `คะแนนไม่เพียงพอ มี ${totalAvailable.toLocaleString()} ต้องการ ${amount.toLocaleString()}`,
            shortage: amount - totalAvailable
        };
    }

    let remaining = amount;
    const deductedFrom = [];
    const updatedBatches = [...pointBatches];

    for (const batch of activeBatches) {
        if (remaining <= 0) break;

        const batchIndex = updatedBatches.findIndex(b => b.id === batch.id);
        const deductFromBatch = Math.min(batch.amount, remaining);

        deductedFrom.push({
            batchId: batch.id,
            source: batch.source,
            deducted: deductFromBatch,
            originalAmount: batch.amount
        });

        updatedBatches[batchIndex] = {
            ...batch,
            amount: batch.amount - deductFromBatch,
            status: batch.amount - deductFromBatch === 0 ? 'used' : 'active'
        };

        remaining -= deductFromBatch;
    }

    return {
        success: true,
        updatedBatches: updatedBatches.filter(b => b.amount > 0 || b.status !== 'used'),
        deductedFrom,
        totalDeducted: amount,
        message: `หักคะแนนสำเร็จ ${amount.toLocaleString()} คะแนน`
    };
};

/**
 * Create a new point transaction record
 * @param {Object} params - Transaction parameters
 * @returns {Object} Transaction record
 */
export const createTransaction = ({
    type,
    amount,
    description,
    descriptionEn = '',
    reference = null,
    promotionId = null,
    category = null
}) => {
    const now = new Date();
    const typeInfo = transactionTypeLabels[type] || {};

    return {
        id: `txn-${now.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        amount: type.includes('redeem') || type.includes('expire') || type === 'adjust_deduct' || type === 'transfer_out'
            ? -Math.abs(amount)
            : Math.abs(amount),
        description,
        descriptionEn: descriptionEn || description,
        icon: typeInfo.icon || '📝',
        color: typeInfo.color || 'text-gray-600',
        date: now.toISOString(),
        dateFormatted: formatThaiDate(now),
        reference,
        promotionId,
        category
    };
};

/**
 * Calculate point expiry date
 * @param {Date} earnedDate - Date when points were earned
 * @param {number} months - Number of months until expiry
 * @returns {Date} Expiry date
 */
export const calculateExpiryDate = (earnedDate = new Date(), months = expirySettings.defaultExpiryMonths) => {
    const expiryDate = new Date(earnedDate);
    expiryDate.setMonth(expiryDate.getMonth() + months);
    return expiryDate;
};

/**
 * Format date in Thai style
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatThaiDate = (date) => {
    const d = new Date(date);
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
};

/**
 * Get activity summary for display
 * @returns {Array} Array of activity types with their details
 */
export const getActivitySummary = () => {
    return Object.entries(pointEarningRules.activities).map(([key, value]) => ({
        id: key,
        points: value.points,
        limit: value.limit,
        period: value.period,
        periodLabel: {
            day: 'วัน',
            once: 'ครั้งเดียว',
            unlimited: 'ไม่จำกัด',
            'per-survey': 'ต่อแบบสำรวจ',
            'per-movie': 'ต่อหนัง',
            'per-event': 'ต่องาน'
        }[value.period] || value.period
    }));
};

/**
 * Check if a promotion is currently active
 * @param {Object} promotion - Promotion object
 * @returns {boolean} Whether promotion is active
 */
export const isPromotionActive = (promotion) => {
    if (!promotion.isActive) return false;

    const now = new Date();
    const validFrom = new Date(promotion.validFrom);
    const validUntil = new Date(promotion.validUntil);

    return now >= validFrom && now <= validUntil;
};

/**
 * Get all currently active promotions
 * @returns {Array} Array of active promotions
 */
export const getActivePromotionsList = () => {
    return activePromotions.filter(isPromotionActive);
};
