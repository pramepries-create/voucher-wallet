// Mock API service for coupon redemption
// In production, replace with actual API calls

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock coupon database (same codes from VoucherWallet)
const mockCoupons = {
    'MVF1121-145': {
        id: 1,
        code: 'MVF1121-145',
        title: 'ดูหนังฟรี 1 ที่นั่ง',
        titleEn: 'Free Movie Ticket',
        points: 100,
        expiry: '31 ม.ค. 2569',
        status: 'available',
        icon: '🎬',
        tokenType: 'FLIPS',
        userName: 'คุณสมชาย'
    },
    'AGP325-009': {
        id: 2,
        code: 'AGP325-009',
        title: 'ถ่ายรูปกับดารา (Group)',
        titleEn: 'Photo with Celebrity',
        points: 500,
        expiry: '1 ม.ค. 2569',
        status: 'expired',
        icon: '📸',
        tokenType: 'FLIPS',
        userName: 'คุณสมชาย'
    },
    'MDW8633-123': {
        id: 3,
        code: 'MDW8633-123',
        title: 'เข้าชมกองถ่ายภาพยนตร์',
        titleEn: 'Movie Set Visit',
        points: 2400,
        expiry: '23 ก.ค. 2569',
        status: 'available',
        icon: '🎬',
        tokenType: 'FLIPS',
        userName: 'คุณสมชาย'
    },
    'CTG2024-001': {
        id: 4,
        code: 'CTG2024-001',
        title: 'ส่วนลด 20% Gaming Gear',
        titleEn: '20% Gaming Gear Discount',
        points: 500,
        expiry: '28 ก.พ. 2569',
        status: 'available',
        icon: '🎮',
        tokenType: 'CTRL G',
        userName: 'คุณสมชาย'
    },
    'TBF2024-001': {
        id: 5,
        code: 'TBF2024-001',
        title: 'ล่องเรือยอร์ช 1 วัน',
        titleEn: 'Yacht Day Trip',
        points: 5000,
        expiry: '30 มิ.ย. 2569',
        status: 'available',
        icon: '⛵',
        tokenType: 'TBF',
        userName: 'คุณสมชาย'
    },
    'HTL2024-001': {
        id: 6,
        code: 'HTL2024-001',
        title: 'ห้องพักหรู 1 คืน',
        titleEn: 'Luxury Room 1 Night',
        points: 3000,
        expiry: '30 มิ.ย. 2569',
        status: 'available',
        icon: '🏨',
        tokenType: 'Hotel',
        userName: 'คุณสมชาย'
    }
};

/**
 * Validate a coupon code
 * @param {string} code - Coupon code to validate
 * @returns {Promise<{success: boolean, coupon?: object, error?: string}>}
 */
export const validateCoupon = async (code) => {
    await delay(800); // Simulate network delay

    const normalizedCode = code.trim().toUpperCase();
    const coupon = mockCoupons[normalizedCode];

    if (!coupon) {
        return {
            success: false,
            error: 'ไม่พบคูปองนี้ในระบบ'
        };
    }

    if (coupon.status === 'expired') {
        return {
            success: false,
            error: 'คูปองนี้หมดอายุแล้ว',
            coupon
        };
    }

    if (coupon.status === 'used') {
        return {
            success: false,
            error: 'คูปองนี้ถูกใช้ไปแล้ว',
            coupon
        };
    }

    return {
        success: true,
        coupon
    };
};

/**
 * Redeem a coupon
 * @param {string} code - Coupon code to redeem
 * @returns {Promise<{success: boolean, message?: string, error?: string, transactionId?: string}>}
 */
export const redeemCoupon = async (code) => {
    await delay(1200); // Simulate network delay

    const normalizedCode = code.trim().toUpperCase();
    const coupon = mockCoupons[normalizedCode];

    if (!coupon) {
        return {
            success: false,
            error: 'ไม่พบคูปองนี้ในระบบ'
        };
    }

    if (coupon.status !== 'available') {
        return {
            success: false,
            error: 'ไม่สามารถแลกคูปองนี้ได้'
        };
    }

    // Simulate successful redemption
    // In real app, this would update the database
    mockCoupons[normalizedCode].status = 'used';

    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    return {
        success: true,
        message: 'แลกคูปองสำเร็จ!',
        transactionId,
        coupon: mockCoupons[normalizedCode]
    };
};

/**
 * Get coupon details
 * @param {string} code - Coupon code
 * @returns {Promise<{success: boolean, coupon?: object, error?: string}>}
 */
export const getCouponDetails = async (code) => {
    await delay(500);

    const normalizedCode = code.trim().toUpperCase();
    const coupon = mockCoupons[normalizedCode];

    if (!coupon) {
        return {
            success: false,
            error: 'ไม่พบคูปองนี้ในระบบ'
        };
    }

    return {
        success: true,
        coupon
    };
};

export default {
    validateCoupon,
    redeemCoupon,
    getCouponDetails
};
