/**
 * Audit Log Service
 * Tracks all coupon redemption activities for security and fraud prevention
 */

// Mock storage for audit logs (in production, this would be sent to backend)
let auditLogs = [];

/**
 * Staff/Branch data (mock)
 */
const mockStaff = {
    'STF001': { name: 'สมชาย ใจดี', branchId: 'BRN001', branchName: 'Central World' },
    'STF002': { name: 'สมหญิง รักงาน', branchId: 'BRN002', branchName: 'Siam Paragon' },
    'STF003': { name: 'ประยุทธ์ ขยัน', branchId: 'BRN001', branchName: 'Central World' },
};

/**
 * Get current logged-in staff (mock - in production, get from auth context)
 */
export const getCurrentStaff = () => {
    // Mock: return first staff member
    const staffId = localStorage.getItem('staffId') || 'STF001';
    return {
        staffId,
        ...mockStaff[staffId]
    };
};

/**
 * Set current staff (for demo purposes)
 */
export const setCurrentStaff = (staffId) => {
    localStorage.setItem('staffId', staffId);
};

/**
 * Log a redemption attempt
 * @param {Object} params - Log parameters
 * @returns {Object} Created log entry
 */
export const logRedemption = ({
    couponId,
    couponCode,
    couponTitle,
    customerId,
    customerName,
    status, // 'success' | 'failed' | 'expired' | 'already_used'
    errorReason = null,
    pointsRedeemed = 0
}) => {
    const staff = getCurrentStaff();
    const timestamp = new Date().toISOString();

    const logEntry = {
        id: `LOG${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        timestamp,

        // Staff info
        staffId: staff.staffId,
        staffName: staff.name,
        branchId: staff.branchId,
        branchName: staff.branchName,

        // Coupon info
        couponId,
        couponCode,
        couponTitle,

        // Customer info
        customerId,
        customerName,

        // Transaction info
        status,
        errorReason,
        pointsRedeemed,

        // Device info (for fraud detection)
        deviceInfo: {
            userAgent: navigator.userAgent,
            timestamp: Date.now()
        }
    };

    // Add to local storage/memory
    auditLogs.unshift(logEntry);

    // Persist to localStorage (mock backend)
    try {
        const existing = JSON.parse(localStorage.getItem('auditLogs') || '[]');
        existing.unshift(logEntry);
        localStorage.setItem('auditLogs', JSON.stringify(existing.slice(0, 1000))); // Keep last 1000
    } catch (e) {
        console.error('Failed to persist audit log:', e);
    }

    console.log('[AUDIT LOG]', logEntry);

    return logEntry;
};

/**
 * Get audit logs with optional filters
 * @param {Object} filters - Filter options
 * @returns {Array} Filtered logs
 */
export const getAuditLogs = (filters = {}) => {
    try {
        const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');

        let filtered = logs;

        if (filters.staffId) {
            filtered = filtered.filter(log => log.staffId === filters.staffId);
        }

        if (filters.branchId) {
            filtered = filtered.filter(log => log.branchId === filters.branchId);
        }

        if (filters.status) {
            filtered = filtered.filter(log => log.status === filters.status);
        }

        if (filters.startDate) {
            const start = new Date(filters.startDate).getTime();
            filtered = filtered.filter(log => new Date(log.timestamp).getTime() >= start);
        }

        if (filters.endDate) {
            const end = new Date(filters.endDate).getTime();
            filtered = filtered.filter(log => new Date(log.timestamp).getTime() <= end);
        }

        if (filters.limit) {
            filtered = filtered.slice(0, filters.limit);
        }

        return filtered;
    } catch (e) {
        console.error('Failed to get audit logs:', e);
        return [];
    }
};

/**
 * Get statistics for dashboard
 */
export const getAuditStats = () => {
    const logs = getAuditLogs();
    const today = new Date().toDateString();
    const todayLogs = logs.filter(log => new Date(log.timestamp).toDateString() === today);

    return {
        totalToday: todayLogs.length,
        successToday: todayLogs.filter(l => l.status === 'success').length,
        failedToday: todayLogs.filter(l => l.status !== 'success').length,
        totalAllTime: logs.length
    };
};

/**
 * Export logs to CSV format
 * @param {Array} logs - Logs to export
 * @returns {string} CSV string
 */
export const exportToCSV = (logs) => {
    const headers = ['ID', 'Timestamp', 'Staff', 'Branch', 'Coupon Code', 'Customer', 'Status', 'Points', 'Error Reason'];
    const rows = logs.map(log => [
        log.id,
        log.timestamp,
        log.staffName,
        log.branchName,
        log.couponCode,
        log.customerName,
        log.status,
        log.pointsRedeemed,
        log.errorReason || ''
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

    return csvContent;
};

/**
 * Clear all logs (for testing)
 */
export const clearLogs = () => {
    auditLogs = [];
    localStorage.removeItem('auditLogs');
};

export default {
    getCurrentStaff,
    setCurrentStaff,
    logRedemption,
    getAuditLogs,
    getAuditStats,
    exportToCSV,
    clearLogs
};
