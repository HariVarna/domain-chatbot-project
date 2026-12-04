/**
 * Sliding-window rate limiter to enforce external API quotas (e.g. IGDB 4 req/sec).
 */
export class RateLimiter {
  private timestamps: number[] = [];
  private queue: Promise<void> = Promise.resolve();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  async acquire(): Promise<void> {
    const run = this.queue.then(async () => {
      while (true) {
        const now = Date.now();
        this.timestamps = this.timestamps.filter((ts) => now - ts < this.windowMs);
        if (this.timestamps.length < this.maxRequests) {
          this.timestamps.push(now);
          return;
        }
        const oldest = this.timestamps[0];
        const waitMs = Math.max(10, this.windowMs - (now - oldest) + 5);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    });
    this.queue = run.catch(() => {});
    return run;
  }
}
