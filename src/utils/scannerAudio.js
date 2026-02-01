/**
 * Scanner Audio Effects
 * Provides audio feedback for QR code scanning results
 */

// Audio context singleton
let audioContext = null;

/**
 * Initialize audio context (must be called after user interaction)
 */
const initAudio = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
};

/**
 * Play a tone with specified frequency and duration
 * @param {number} frequency - Frequency in Hz
 * @param {number} duration - Duration in milliseconds
 * @param {string} type - Oscillator type ('sine', 'square', 'triangle', 'sawtooth')
 */
const playTone = (frequency, duration, type = 'sine') => {
    try {
        const ctx = initAudio();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        // Fade in
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);

        // Fade out
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration / 1000);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + duration / 1000);
    } catch (e) {
        console.warn('Audio playback failed:', e);
    }
};

/**
 * Play success sound (pleasant "ติ๊ง" chime)
 * Two ascending tones
 */
export const playSuccess = () => {
    try {
        const ctx = initAudio();

        // First tone (C5)
        setTimeout(() => playTone(523, 150, 'sine'), 0);
        // Second tone (E5) - higher, pleasant
        setTimeout(() => playTone(659, 200, 'sine'), 100);
        // Third tone (G5) - even higher
        setTimeout(() => playTone(784, 300, 'sine'), 200);
    } catch (e) {
        console.warn('Success sound failed:', e);
    }
};

/**
 * Play error sound (harsh "ตื๊ด" buzzer)
 * Single harsh tone
 */
export const playError = () => {
    try {
        const ctx = initAudio();

        // Harsh buzz tone
        playTone(200, 100, 'sawtooth');
        setTimeout(() => playTone(150, 150, 'sawtooth'), 150);
    } catch (e) {
        console.warn('Error sound failed:', e);
    }
};

/**
 * Play scan sound (short beep when QR detected)
 */
export const playScan = () => {
    try {
        playTone(880, 80, 'sine');
    } catch (e) {
        console.warn('Scan sound failed:', e);
    }
};

/**
 * Trigger device vibration if supported
 * @param {number|number[]} pattern - Vibration pattern in milliseconds
 */
export const vibrate = (pattern = 200) => {
    try {
        if (navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    } catch (e) {
        console.warn('Vibration not supported');
    }
};

/**
 * Play success feedback (sound + vibration)
 */
export const successFeedback = () => {
    playSuccess();
    vibrate(100);
};

/**
 * Play error feedback (sound + vibration)
 */
export const errorFeedback = () => {
    playError();
    vibrate([100, 50, 100]);
};

export default {
    playSuccess,
    playError,
    playScan,
    vibrate,
    successFeedback,
    errorFeedback
};
