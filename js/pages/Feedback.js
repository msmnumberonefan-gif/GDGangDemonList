import Btn from '../components/Btn.js';

export default {
    components: { Btn },
    template: `
        <main class="page-feedback" style="max-width: 640px; margin: 2rem auto; padding: 0 1rem;">
            <h1>Feedback</h1>
            <p class="type-label-md" style="color: #aaa; margin-bottom: 1.5rem;">
                Send level submissions, record fixes, or general suggestions.
            </p>

            <form @submit.prevent="onSubmit" style="display: flex; flex-direction: column; gap: 1rem;">
                <label style="display: flex; flex-direction: column; gap: 0.4rem;">
                    <span>GD / Discord Name (optional)</span>
                    <input type="text" v-model="name" placeholder="Your username">
                </label>

                <label style="display: flex; flex-direction: column; gap: 0.4rem;">
                    <span>Type</span>
                    <select v-model="category">
                        <option value="Level Suggestion">Level Suggestion</option>
                        <option value="Record / Placement Fix">Record / Placement Fix</option>
                        <option value="Bug Report">Bug Report</option>
                        <option value="Other">Other</option>
                    </select>
                </label>

                <label style="display: flex; flex-direction: column; gap: 0.4rem;">
                    <span>Message</span>
                    <textarea v-model="message" rows="6" required placeholder="Write your feedback here..."></textarea>
                </label>

                <Btn :disabled="submitting">{{ submitting ? 'Sending...' : 'Send Feedback' }}</Btn>
            </form>

            <p v-if="status" style="margin-top: 1rem; color: #00b54b;">{{ status }}</p>
            <p v-if="error" style="margin-top: 1rem; color: #e91e63;">{{ error }}</p>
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
