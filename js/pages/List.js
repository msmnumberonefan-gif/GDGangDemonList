import { store } from '../main.js';
import { embed } from '../util.js';
import { score } from '../score.js';
import { fetchEditors, fetchList } from '../content.js';

import Spinner from '../components/Spinner.js';
import LevelAuthors from '../components/List/LevelAuthors.js';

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

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list">
                        <td class="rank">
                            <p v-if="i + 1 <= 150" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i" style="display: flex; align-items: center; gap: 8px; width: 100%;">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                                <img
                                    v-if="level && difficultyIcon(level, i + 1)"
                                    :src="difficultyIcon(level, i + 1)"
                                    :alt="level.difficulty || 'demon difficulty'"
                                    style="width: 1.65em; height: 1.65em; object-fit: contain; margin-left: auto; flex-shrink: 0;"
                                />
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="mobile-level-picker" v-if="list && list.length">
                    <label for="mobile-demon-select">Jump to level:</label>
                    <select
                        id="mobile-demon-select"
                        :value="selected"
                        @change="selected = Number($event.target.value)"
                    >
                        <option
                            v-for="([level, err], i) in list"
                            :key="i"
                            :value="i"
                            :disabled="!level"
                        >
                            #{{ i + 1 }} — {{ level?.name || \`Error (\${err}.json)\` }}
                        </option>
                    </select>
                </div>
                <div class="level" v-if="level">
                    <h1 style="display: inline-flex; align-items: center; gap: 0.35em;">
                        <span>{{ level.name }}</span>
                        <img
                            v-if="difficultyIcon(level, selected + 1)"
                            :src="difficultyIcon(level, selected + 1)"
                            :alt="level.difficulty || 'demon difficulty'"
                            style="width: 1em; height: 1em; object-fit: contain;"
                        />
                    </h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <iframe class="video" :src="embed(level.verification)" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Password</div>
                            <p>{{ level.password || 'Free to copy' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 150"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}Hz</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Original List by <a href="https://me.redlimerl.com/" target="_blank">RedLime</a></p>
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
                    <h3>Submission Requirements</h3>
                    <p>
                        Achieved the record without using hacks (however, FPS bypass is allowed, up to 360fps)
                    </p>
                    <p>
                        Achieved the record on the level that is listed on the site - please check the level ID before you submit a record
                    </p>
                    <p>
                        Have either source audio or clicks/taps in the video. Edited audio only does not count
                    </p>
                    <p>
                        The recording must have a previous attempt and entire death animation shown before the completion, unless the completion is on the first attempt. Everyplay records are exempt from this
                    </p>
                    <p>
                        Do not use secret routes or bug routes
                    </p>
                    <p>
                        Do not use easy modes, only a record of the unmodified level qualifies
                    </p>
                    <p>
                        That's it really, thank Zabliss for this website.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store,
    }),
    computed: {
        level() {
            return this.list?.[this.selected]?.[0] ?? null;
        },
    },
    async mounted() {
        const [listResult, editorsResult] = await Promise.all([
            fetchList(),
            fetchEditors(),
        ]);

        this.list = listResult;
        this.editors = Array.isArray(editorsResult) ? editorsResult : [];

        // Error handling
        if (!this.list) {
            this.errors = [
                'Failed to load list. Retry in a few minutes or notify list staff.',
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => `Failed to load level. (${err}.json)`),
            );
            if (!Array.isArray(editorsResult)) {
                this.errors.push('Failed to load list editors.');
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
        difficultyIcon(level, rank) {
            const explicit = (level?.difficulty || '').toLowerCase();
            if (difficultyIconMap[explicit]) {
                return difficultyIconMap[explicit];
            }

            if ((level?.name || '').trim().toLowerCase() === 'fusion') {
                return difficultyIconMap.hard;
            }

            if (rank <= 5) {
                return difficultyIconMap.extreme;
            }

            return difficultyIconMap.insane;
        },
    },
};
