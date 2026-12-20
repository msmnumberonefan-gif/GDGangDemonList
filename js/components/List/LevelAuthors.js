export default {
    props: {
        author: {
            type: String,
            required: true,
        },
        creators: {
            type: Array,
            required: true,
        },
        verifier: {
            type: String,
            required: true,
        },
    },
    template: `
        <div class="level-authors">
            <template v-if="selfVerified">
                <div class="type-title-sm">Creator & Verifier</div>
                <p class="type-body">
                    <span>{{ author }}</span>
                </p>
            </template>
            <template v-else-if="extraCreators.length === 0">
                <div class="type-title-sm">Creator</div>
                <p class="type-body">
                    <span>{{ author }}</span>
                </p>
                <div class="type-title-sm">Verifier</div>
                <p class="type-body">
                    <span>{{ verifier }}</span>
                </p>
            </template>
            <template v-else>
                <div class="type-title-sm">Creators</div>
                <p class="type-body">
                    <template v-for="(creator, index) in allCreators" :key="\`creator-\${creator}-\${index}\`">
                        <span>{{ creator }}</span><span v-if="index < allCreators.length - 1">, </span>
                    </template>
                </p>
                <div class="type-title-sm">Verifier</div>
                <p class="type-body">
                    <span>{{ verifier }}</span>
                </p>
            </template>
        </div>
    `,

    computed: {
        extraCreators() {
            const base = (this.author || '').trim().toLowerCase();
            const seen = new Set();
            return (this.creators || []).filter((c) => {
                const name = (c || '').trim();
                const key = name.toLowerCase();
                if (!name || key === base || seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        },
        allCreators() {
            return this.author ? [this.author, ...this.extraCreators] : this.extraCreators;
        },
        selfVerified() {
            return (
                (this.author || '').trim().toLowerCase() === (this.verifier || '').trim().toLowerCase() &&
                this.extraCreators.length === 0
            );
        },
    },
};
