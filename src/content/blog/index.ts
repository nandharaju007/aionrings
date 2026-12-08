import type { BlogPost } from "./types";
import { post as meetAion } from "./posts/meet-aion";
import { post as sleep } from "./posts/what-your-body-does-while-you-sleep";
import { post as hrv } from "./posts/hrv-explained";
import { post as ringVsWatch } from "./posts/smart-ring-vs-smartwatch";
import { post as stress } from "./posts/hidden-cost-of-everyday-stress";
import { post as recovery } from "./posts/why-recovery-matters";
import { post as ecg } from "./posts/understanding-heart-rhythm-ecg";
import { post as personal } from "./posts/future-of-wellness-is-personal";
import { post as women } from "./posts/smart-rings-for-women";
import { post as steps } from "./posts/beyond-step-counting";
import { post as ringVsBand } from "./posts/smart-ring-vs-fitness-band";
import { post as worthWearing } from "./posts/what-makes-a-smart-ring-worth-wearing";
import { post as sizing } from "./posts/smart-ring-sizing-guide";
import { post as habits } from "./posts/small-daily-habits";
import { post as next } from "./posts/what-comes-next-for-wearable-technology";

/** Display order on the journal landing page. */
export const BLOG_POSTS: BlogPost[] = [
  meetAion, sleep, hrv, ringVsWatch, stress, recovery, ecg, personal, women, steps, ringVsBand, worthWearing, sizing, habits, next,
];
