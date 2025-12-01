// src/LowPassFilter.js

export class LowPassFilter {
  constructor(alpha, initialValue = null) {
    /**
     * alpha: smoothing factor (0 < alpha <= 1)
     *        smaller = smoother but slower response
     * initialValue: optional starting value for the filter
     */
    if (alpha <= 0.0 || alpha > 1.0) {
      throw new Error("alpha must be in (0, 1].");
    }
    this.alpha = alpha;
    this.y = initialValue;
    this.initialized = initialValue !== null;
  }

  reset(value = null) {
    /**
     * Reset the filter to a given value (or uninitialized if null)
     */
    this.y = value;
    this.initialized = value !== null;
  }

  update(raw) {
    /**
     * Feed one raw sample in, get one filtered value out.
     */
    if (!this.initialized) {
      // On first call, just take the raw value as starting point
      this.y = raw;
      this.initialized = true;
    } else {
      // EMA: y = y + alpha * (x - y)
      this.y = this.y + this.alpha * (raw - this.y);
    }
    return this.y;
  }
}
