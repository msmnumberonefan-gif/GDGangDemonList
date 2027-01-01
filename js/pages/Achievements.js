import { embed } from '../util.js';
import { fetchAchievements } from '../content.js';
import Spinner from '../components/Spinner.js';

export default {
    components: { Spinner },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="achievements.length">
                    <tr v-for="(item, i) in achievements" :key="i">
                        <td class="rank">
                            <p class="type-label-lg">#{{ i + 1 }}</p>
                        </td>
                        <td class="level" :class="{ 'active': selected === i }">
                            <button @click="selected = i" style="display: flex; flex-direction: column; align-items: flex-start; width: 100%;">
                                <span class="type-label-lg">{{ item.level }}</span>
                                <span class="type-label-sm">{{ item.run }} — {{ item.player }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>

            <div class="level-container">
                <div class="level" v-if="current">
                    <h1>{{ current.level }} ({{ current.run }})</h1>
                    <p class="type-label-lg">Achieved by {{ current.player }}</p>
                    <iframe
                        v-if="current.verification"
                        class="video"
                        :src="embed(current.verification)"
                        frameborder="0"
                    ></iframe>
                    <ul class="stats">
                        <li v-if="current.id">
                            <div class="type-title-sm">Level ID</div>
                            <p>{{ current.id }}</p>
                        </li>
                        <li v-if="current.date">
                            <div class="type-title-sm">Date</div>
                            <p>{{ current.date }}</p>
                        </li>
                    </ul>
                    <p v-if="current.note">{{ current.note }}</p>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>No achievements listed yet.</p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        achievements: [],
        selected: 0,
        loading: true,
    }),
    computed: {
        current() {
            return this.achievements[this.selected] ?? null;
        },
    },
    async mounted() {
        const data = await fetchAchievements();
        this.achievements = Array.isArray(data) ? data : [];
        this.loading = false;
    },
    methods: {
        embed,
    },
};
