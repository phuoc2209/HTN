// Queue configuration for background jobs
// Currently using simple in-memory queue, can be replaced with Redis/Bull in production

class SimpleQueue {
    constructor() {
        this.jobs = [];
        this.processing = false;
    }

    add(job) {
        this.jobs.push({
            id: Date.now() + Math.random(),
            data: job,
            status: 'pending',
            createdAt: new Date()
        });
        this.process();
    }

    async process() {
        if (this.processing || this.jobs.length === 0) return;

        this.processing = true;
        const job = this.jobs.shift();

        if (job) {
            try {
                job.status = 'processing';
                await this.executeJob(job);
                job.status = 'completed';
            } catch (error) {
                job.status = 'failed';
                job.error = error.message;
            }
        }

        this.processing = false;
        if (this.jobs.length > 0) {
            setImmediate(() => this.process());
        }
    }

    async executeJob(job) {
        // Override this method for specific job types
        console.log('Processing job:', job.data);
    }
}

const emailQueue = new SimpleQueue();
const notificationQueue = new SimpleQueue();

module.exports = {
    emailQueue,
    notificationQueue,
    SimpleQueue
};
 o