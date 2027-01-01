import { store } from '../main.js';
import { embed } from '../util.js';
import { fetchAchievements, fetchEditors } from '../content.js';

import Spinner from '../components/Spinner.js';

const roleIconMap = {
    owner: 'crown',
    admin: 'user-gear',
    helper: 'user-shield',
    dev: 'code',
    trial: 'user-lock',
};

const difficultyIconMap = {
    extreme: 'assets/extreme.png',
    insane: 'assets/insane.png',
    hard: 'assets/hard.png',
};

const DEFAULT_SUBMISSION_NOTE =
    'Hardest part of black blizzard and a bit of the drop. 58-100 is not as difficult due to 63-100 being the easiest part of the level.';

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
                            <button @click="selected = i" style="display: flex; align-items: center; gap: 8px; width: 100%;">
                                <span class="type-label-lg">{{ item.level }} ({{ item.run }})</span>
                                <img
                                    v-if="difficultyIcon(item, i + 1)"
                                    :src="difficultyIcon(item, i + 1)"
                                    :alt="item.difficulty || 'demon difficulty'"
                                    style="width: 1.65em; height: 1.65em; object-fit: contain; margin-left: auto; flex-shrink: 0;"
                                />
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="mobile-level-picker" v-if="achievements.length">
                    <label for="mobile-achievement-select">Jump to achievement:</label>
                    <select
                        id="mobile-achievement-select"
                        :value="selected"
                        @change="selected = Number($event.target.value)"
                    >
                        <option
                            v-for="(item, i) in achievements"
                            :key="i"
                            :value="i"
                        >
                            #{{ i + 1 }} — {{ item.level }} ({{ item.run }})
                        </option>
                    </select>
                </div>
                <div class="level" v-if="current" style="align-items: flex-start; gap: 0.9rem; max-width: 46rem;">
                    <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap;">
                        <h1 style="margin: 0; white-space: nowrap;">{{ current.level }} — {{ current.run }}</h1>
                        <img
                            v-if="difficultyIcon(current, selected + 1)"
                            :src="difficultyIcon(current, selected + 1)"
                            :alt="current.difficulty || 'demon difficulty'"
                            style="width: 2.25rem; height: 2.25rem; object-fit: contain; flex-shrink: 0;"
                        />
                    </div>
                    <p class="type-label-lg" style="margin: 0;">Achieved by {{ current.player }}</p>

                    <iframe
                        v-if="youtubeEmbed(current.verification || current.proof)"
                        class="video"
                        :src="youtubeEmbed(current.verification || current.proof)"
                        frameborder="0"
                    ></iframe>

                    <div
                        v-else-if="current.verification || current.proof"
                        style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin: 0.25rem 0;"
                    >
                        <a
                            class="btn type-label-lg"
                            :href="current.verification || current.proof"
                            target="_blank"
                            rel="noopener"
                            style="display: inline-flex; align-items: center; padding: 0.65rem 1.15rem; border-radius: 0.5rem; text-decoration: none; font-family: 'Lexend Deca', sans-serif;"
                        >
                            Watch Proof Video
                        </a>
                        <button
                            class="btn type-label-lg"
                            @click="copyProof(current.verification || current.proof)"
                            style="padding: 0.65rem 1rem; border-radius: 0.5rem; border: none; cursor: pointer; font-family: 'Lexend Deca', sans-serif; opacity: 0.9;"
                        >
                            {{ copied ? 'Copied Link' : 'Copy Proof Link' }}
                        </button>
                    </div>

                    <ul class="stats" style="justify-content: flex-start; text-align: left; gap: 2.25rem; margin-top: 0.25rem;">
                        <li>
                            <div class="type-title-sm">Rank</div>
                            <p class="type-body">#{{ selected + 1 }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Run</div>
                            <p class="type-body">{{ current.run }}</p>
                        </li>
                        <li v-if="current.difficulty">
                            <div class="type-title-sm">Difficulty</div>
                            <p class="type-body" style="text-transform: capitalize;">{{ current.difficulty }}</p>
                        </li>
                        <li v-if="current.id">
                            <div class="type-title-sm">ID</div>
                            <p class="type-body">{{ current.id }}</p>
                        </li>
                        <li v-if="current.date">
                            <div class="type-title-sm">Date</div>
                            <p class="type-body">{{ current.date }}</p>
                        </li>
                    </ul>

                    <div
                        style="width: 100%; padding: 1rem 1.15rem; border-radius: 0.65rem; border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(255, 255, 255, 0.03);"
                    >
                        <div class="type-title-sm" style="margin-bottom: 0.35rem;">Submission Notes</div>
                        <p class="type-body" style="margin: 0; opacity: 0.9;">
                            {{ current.note || defaultNote }}
                        </p>
                    </div>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container" style="min-width: 0;">
                <div class="meta" style="overflow-wrap: break-word; word-break: break-word;">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <template v-if="editors && editors.length > 0">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors" :key="editor.name">
                                <img :src="\`assets/\${roleIconMap[editor.role] || 'crown'}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Achievement Rules</h3>
                    <p>
                        Challenge runs and notable completions are ranked separately from standard leaderboard points.
                    </p>
                    <p>
                        Include raw footage or source audio/clicks in your submission.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        achievements: [],
        editors: [],
        selected: 0,
        loading: true,
        errors: [],
        copied: false,
        defaultNote: DEFAULT_SUBMISSION_NOTE,
        roleIconMap,
        store,
    }),
    computed: {
        current() {
            return this.achievements[this.selected] ?? null;
        },
    },
    async mounted() {
        const [achievementsResult, editorsResult] = await Promise.all([
            fetchAchievements(),
            fetchEditors(),
        ]);

        this.achievements = Array.isArray(achievementsResult) ? achievementsResult : [];
        this.editors = Array.isArray(editorsResult) ? editorsResult : [];

        if (!Array.isArray(achievementsResult)) {
            this.errors.push('Failed to load achievements (_achievements.json).');
        }
        if (!Array.isArray(editorsResult)) {
            this.errors.push('Failed to load list editors.');
        }

        this.loading = false;
    },
    methods: {
        embed,
        difficultyIcon(item, rank) {
            const explicit = (item?.difficulty || '').toLowerCase();
            if (difficultyIconMap[explicit]) {
                return difficultyIconMap[explicit];
            }
            return rank <= 5 ? difficultyIconMap.extreme : difficultyIconMap.insane;
        },
        youtubeEmbed(url) {
            if (!url) return '';
            if (url.includes('youtube.com') || url.includes('youtu.be')) {
                return embed(url);
            }
            return '';
        },
        async copyProof(url) {
            if (!url || !navigator.clipboard) return;
            try {
                await navigator.clipboard.writeText(url);
                this.copied = true;
                setTimeout(() => {
                    this.copied = false;
                }, 1500);
            } catch {
                // Ignore clipboard permission errors
            }
        },
    },
};
