/**
 * QR Code Generator with TOTP-like security
 * Generates encrypted, time-based QR codes for coupon redemption
 */

// Configuration
const QR_REFRESH_INTERVAL = 30; // seconds
const SECRET_KEY = 'FLIPS_SECURE_2024'; // In production, use proper key management

/**
 * Get current time slot (changes every 30 seconds)
 * @returns {number} Current time slot
 */
export const getTimeSlot = () => {
    return Math.floor(Date.now() / (QR_REFRESH_INTERVAL * 1000));
};

/**
 * Get seconds remaining in current time slot
 * @returns {number} Seconds remaining
 */
export const getSecondsRemaining = () => {
    const now = Date.now();
    const slotStart = Math.floor(now / (QR_REFRESH_INTERVAL * 1000)) * (QR_REFRESH_INTERVAL * 1000);
    const slotEnd = slotStart + (QR_REFRESH_INTERVAL * 1000);
    return Math.ceil((slotEnd - now) / 1000);
};

/**
 * Simple XOR-based encryption (mock for demo)
 * In production, use proper AES-256 encryption
 * @param {string} data - Data to encrypt
 * @param {string} key - Encryption key
 * @returns {string} Encrypted data
 */
const xorEncrypt = (data, key) => {
    let result = '';
    for (let i = 0; i < data.length; i++) {
        result += String.fromCharCode(
            data.charCodeAt(i) ^ key.charCodeAt(i % key.length)
        );
    }
    return result;
};

/**
 * Convert string to Base64 (browser-safe)
 * @param {string} str - String to encode
 * @returns {string} Base64 encoded string
 */
const toBase64 = (str) => {
    try {
        return btoa(unescape(encodeURIComponent(str)));
    } catch (e) {
        return btoa(str);
    }
};

/**
 * Convert Base64 to string
 * @param {string} str - Base64 string
 * @returns {string} Decoded string
 */
export const fromBase64 = (str) => {
    try {
        return decodeURIComponent(escape(atob(str)));
    } catch (e) {
        return atob(str);
    }
};

/**
 * Generate secure QR payload
 * @param {Object} couponData - Coupon data to encode
 * @returns {Object} QR payload with encrypted data and metadata
 */
export const generateSecurePayload = (couponData) => {
    const timeSlot = getTimeSlot();
    const timestamp = Date.now();

    // Create payload with coupon data and timing info
    const payload = {
        c: couponData.code,           // coupon code
        u: couponData.userId || 'USR001', // user ID
        t: timeSlot,                   // time slot for validation
        ts: timestamp,                 // exact timestamp
        n: Math.random().toString(36).substr(2, 8) // nonce for uniqueness
    };

    // Encrypt the payload
    const jsonPayload = JSON.stringify(payload);
    const encrypted = xorEncrypt(jsonPayload, SECRET_KEY + timeSlot);
    const encoded = toBase64(encrypted);

    return {
        data: encoded,
        version: 'v1',
        timeSlot: timeSlot,
        expiresIn: getSecondsRemaining()
    };
};

/**
 * Decrypt and validate QR payload
 * @param {string} encryptedData - Encrypted QR data
 * @returns {Object} Validation result
 */
export const decryptAndValidatePayload = (encryptedData) => {
    try {
        const currentTimeSlot = getTimeSlot();

        // Try current and previous time slot (to handle edge cases)
        for (const slot of [currentTimeSlot, currentTimeSlot - 1]) {
            try {
                const decoded = fromBase64(encryptedData);
                const decrypted = xorEncrypt(decoded, SECRET_KEY + slot);
                const payload = JSON.parse(decrypted);

                // Validate time slot (allow 1 slot tolerance)
                if (Math.abs(payload.t - currentTimeSlot) <= 1) {
                    return {
                        valid: true,
                        payload: payload,
                        couponCode: payload.c,
                        userId: payload.u,
                        timestamp: payload.ts
                    };
                }
            } catch (e) {
                continue;
            }
        }

        return {
            valid: false,
            error: 'QR Code หมดอายุ กรุณาให้ลูกค้าแสดง QR ใหม่'
        };
    } catch (e) {
        return {
            valid: false,
            error: 'QR Code ไม่ถูกต้อง'
        };
    }
};

/**
 * Generate QR code display string
 * @param {Object} couponData - Coupon data
 * @returns {string} QR code string for display
 */
export const generateQRString = (couponData) => {
    const payload = generateSecurePayload(couponData);
    return `FLIPS:${payload.version}:${payload.data}`;
};

export default {
    getTimeSlot,
    getSecondsRemaining,
    generateSecurePayload,
    decryptAndValidatePayload,
    generateQRString,
    QR_REFRESH_INTERVAL
};
