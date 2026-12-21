import Btn from '../components/Btn.js';

export default {
    components: { Btn },
    template: `
        <main class="page-feedback">
            <div class="feedback-card">
                <h1>Feedback</h1>
                <p class="type-label-md feedback-subtitle">
                    Send level submissions, record fixes, or general suggestions.
                </p>

                <form @submit.prevent="onSubmit" class="feedback-form">
                    <label class="feedback-field">
                        <span>GD / Discord Name (optional)</span>
                        <input type="text" v-model="name" placeholder="Your username">
                    </label>

                    <label class="feedback-field">
                        <span>Type</span>
                        <select v-model="category">
                            <option value="Level Suggestion">Level Suggestion</option>
                            <option value="Record / Placement Fix">Record / Placement Fix</option>
                            <option value="Bug Report">Bug Report</option>
                            <option value="Other">Other</option>
                        </select>
                    </label>

                    <label class="feedback-field">
                        <span>Message</span>
                        <textarea v-model="message" rows="6" required placeholder="Write your feedback here..."></textarea>
                    </label>

                    <Btn :disabled="submitting">{{ submitting ? 'Sending...' : 'Send Feedback' }}</Btn>
                </form>

                <p v-if="status" class="feedback-status ok">{{ status }}</p>
                <p v-if="error" class="feedback-status err">{{ error }}</p>
            </div>

            <component :is="'style'">
                .page-feedback {
                    display: block !important;
                    grid-template-columns: none !important;
                    width: 100% !important;
                    min-height: auto !important;
                    padding: 2.5rem 1.5rem !important;
                    box-sizing: border-box;
                }
                .page-feedback .feedback-card {
                    max-width: 640px;
                    margin: 0 auto;
                    padding: 2rem;
                    border-radius: 12px;
                    background: #ffffff;
                    border: 1.5px solid #cbd5e1;
                    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
                    box-sizing: border-box;
                }
                .page-feedback.dark .feedback-card {
                    background: rgba(255, 255, 255, 0.04);
                    border: 1px solid rgba(255, 255, 255, 0.14);
                    box-shadow: none;
                }
                .page-feedback .feedback-subtitle {
                    color: #525866;
                    margin-top: 0.35rem;
                    margin-bottom: 1.5rem;
                }
                .page-feedback.dark .feedback-subtitle {
                    color: #aaa;
                }
                .page-feedback .feedback-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .page-feedback .feedback-field {
                    display: flex;
                    flex-direction: column;
                    gap: 0.4rem;
                }
                .page-feedback input,
                .page-feedback select,
                .page-feedback textarea {
                    width: 100%;
                    box-sizing: border-box;
                    padding: 0.7rem 0.85rem;
                    border-radius: 8px;
                    border: 1px solid #94a3b8;
                    background: #f8fafc;
                    color: #0f172a;
                    font: inherit;
                }
                .page-feedback.dark input,
                .page-feedback.dark select,
                .page-feedback.dark textarea {
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    background: #1b1c22;
                    color: #fff;
                }
                .page-feedback textarea {
                    resize: vertical;
                    min-height: 120px;
                }
                .page-feedback .feedback-status {
                    margin-top: 1rem;
                    font-weight: 600;
                }
                .page-feedback .feedback-status.ok {
                    color: #00b54b;
                }
                .page-feedback .feedback-status.err {
                    color: #e91e63;
                }
            </component>
        </main>
    `,
    data: () => ({
        name: '',
        category: 'Level Suggestion',
        message: '',
        submitting: false,
        status: '',
        error: '',
    }),
    methods: {
        async onSubmit() {
            this.status = '';
            this.error = '';

            if (!this.message.trim()) {
                this.error = 'Please enter a message.';
                return;
            }

            this.submitting = true;

            try {
                const res = await fetch('https://formspree.io/f/mjyrapgp', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({
                        name: this.name || 'Anonymous',
                        category: this.category,
                        message: this.message,
                    }),
                });

                if (!res.ok) {
                    throw new Error('Request failed');
                }

                this.name = '';
                this.message = '';
                this.status = 'Feedback sent! Thanks for helping out.';
            } catch {
                this.error = 'Could not send feedback right now. Try again later.';
            } finally {
                this.submitting = false;
            }
        },
    },
};
