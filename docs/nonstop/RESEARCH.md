# Research

Read this first, so nothing is researched twice. Ideas only: never copy another app's design, words, pictures or code.

**How sure is this?** This cloud session can search the web but can't open most pages. Unless a line says "read in full", it comes from search summaries of the linked page. Numbers are repeated as the summary gave them.

## Cycle 1: what students complain about, and what makes explainers and podcasts work

| What I found | Where | What it means for BrainWave |
|---|---|---|
| The top complaint in 1–3 star reviews of five flashcard apps is good features moving behind a paywall (26%). Wrong AI cards are 12% and growing. People also lost cards after updates. | [unstar.app review analysis](https://unstar.app/blog/quizlet-anki-brainscape-knowt-studysmarter-flashcard-study-apps-ranked-2026) | We have no paywall: keep it that way. Correct answers and never losing work matter more than new features. |
| 98% of 1,005 surveyed students say study tools should adapt to their progress. (A Quizlet-paid survey.) | [Stacker](https://stacker.com/stories/higher-ed/ai-hype-fades-students-still-want-smarter-study-tools) | A tutor that remembers what is hard for you. |
| People worry that note apps become a shortcut to grades without understanding. | [tl;dv on Turbo AI](https://tldv.io/blog/turbo-ai/) | Make the student do something in every format: videos and podcasts should ask questions. |
| Engagement drops sharply after about 6 minutes of video. Hand-made drawing on a tablet and a visible person keep people longer than slides. 6.9 million viewing sessions. | [Guo, Kim, Rubin 2014](https://www.doi.org/10.1145/2556325.2566239), [UBC summary](https://blogs.ubc.ca/videolearninghub/?p=569) | Short by default. Pictures that get drawn while the voice speaks, not finished slides. Wave as the visible teacher. |
| Signaling (pointing at what matters now) helps learning: d = .38. | [Meta-analysis of signaling](https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/A-meta-analysis-of-signaling-principle-in/99900601052901842) | Light up the part of the picture the voice is talking about; dim the rest. |
| Pieces the learner controls help memory and transfer (56 studies). | [Segmenting meta-analysis](https://www.doi.org/10.1007/S10648-018-9456-4) | Chapters with names, replay this part, and a real pause at a question. |
| Short quizzes inside a lesson reduce mind wandering and improve learning (N = 703). Other studies found no gain, so the questions must be about the main idea. | [Chan, Szpunar et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC11965562), [embedded questions](https://link.springer.com/article/10.1007/s12528-020-09263-x) | One or two questions in the middle of a video that wait for an answer. |
| Good explainers: a hook in 5–10 seconds, one idea built up by one picture, then the "aha", then a short recap. Viewers always know where they are. | [QuantumSketch](https://blog-quantumsketch.pages.dev/explainer-videos-students-watch/), [Vidpros on Kurzgesagt](https://vidpros.com/best-explainer-youtube-channels/) | One main picture that grows through the lesson, chapters, a clear ending. |
| NotebookLM sounds real because of the imperfect parts a normal voice reader leaves out: pauses, small fillers, banter. | [Google](https://blog.google/technology/ai/notebooklm-audio-overviews/), [Descript](https://descript.com/blog/article/testing-notebook-for-podcasters) | Short reactions as their own lines, different pauses, unfinished thoughts. In small amounts. |
| What people dislike in it: one host starting line after line with "exactly", banter as padding, enthusiasm about everything. | [Univ. of Arkansas](https://journalismethics.uark.edu/?p=4036), [linguistic study](https://arxiv.org/abs/2511.08654v1) | Count openers and stock phrases in code. Remove padding. Let the hosts disagree. |
| It later got a debate style and different formats. | [TechRadar](https://www.techradar.com/ai-platforms-assistants/gemini/google-notebooklms-ai-podcast-hosts-can-now-get-into-an-argument-over-your-notes) | Offer styles: chat, debate, story, exam revision. |

## Cycle 2: how a great teacher builds a video lesson

| What I found | Where | What it means for BrainWave |
|---|---|---|
| Videos that say the wrong idea out loud and then break it taught far more than clear, smooth ones (effect sizes 0.79 and 0.83). Students called the smooth ones "clear" and learned little. | [Muller et al.](https://openjournals.library.sydney.edu.au/IISME/article/view/6345), [THE Journal](https://thejournal.com/articles/2015/05/05/watching-videos-does-not-necessarily-lead-to-learning.aspx) | Every lesson names the mistake people usually make and shows why it fails. |
| Start with a concrete example; the general rule comes after it has been earned. | [3Blue1Brown FAQ](https://www.3blue1brown.com/faq/), [Dropbox interview](https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i) | The script order: puzzle, example, picture, rule, trap, question, recap. |
| Watching a drawing appear with the explanation helps, but in one study computer animation without a hand did not beat a finished picture. | [Fiorella's dissertation](https://alexandria.ucsb.edu/lib/ark:/48907/f37d2sbv), [guest post](https://learningscientists.org/blog/2017/1/24-1) | Drawing alone isn't magic. Each stroke must come exactly when the voice says it, with a pen that shows where to look. |
| AI-made lesson videos often have overlapping labels, things outside the frame and uneven sizes, worse on hard topics. Checking boxes with numbers fixes it better than looking at pictures. | [TheoremExplainAgent](https://arxiv.org/html/2502.19400v2), [EcoVid](https://arxiv.org/pdf/2611.40472) | The AI never writes drawing code. It fills in a small set of pictures; our code places, measures and separates labels. |
| Text that repeats the voice word for word hurts learning; a few key words help. Learners still prefer captions. | [Yue, Bjork, Bjork](https://sites.lifesci.ucla.edu/psych-bjorklab/wp-content/uploads/sites/13/2016/07/YueBjorkBjork2013_redundancy.pdf), [review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10192876/) | Only key words in the picture. Captions stay a choice. |
| Students rank captions (59%), speed (57%) and transcripts (46%) first. | [UMass survey](https://www.umass.edu/ideas/news/bridging-gaps-video-education) | Keep captions and speed; add a transcript you can tap to jump. |
| For small children, a pause alone does little; a reaction to their answer matters. | [Vanderbilt](https://news.vanderbilt.edu/2017/01/31/rules-of-engagement), [Disney Research](https://studios.disneyresearch.com/wp-content/uploads/2019/04/Investigating-the-Effects-of-Interactive-Features-for-Preschool-Television-Programming.pdf) | A question waits for a real answer and answers back. |
| Brilliant puts the problem before the explanation and gives feedback while the thought is fresh. | [Brilliant on teaching math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/) | A question can come before the reveal, as a guess. |
| Drawing lines on the web: `pathLength="1"` and a dash offset; show the finished picture when motion is reduced. | [Stefan Judis](https://www.stefanjudis.com/blog/pathlength-makes-makes-svg-path-animations-easier-to-manage), [SVGator](https://www.svgator.com/blog/how-to-create-svg-text-animations/) | Plain SVG, no extra library, works on weak phones. |

Not found: honest student reviews of NotebookLM's video overviews. They are one narrator over slides, which is what we want to beat.

## Cycle 3: podcasts that sound like two people

| What I found | Where | What it means for BrainWave |
|---|---|---|
| Google writes an outline, revises it, writes the script, criticises it and edits it. Pauses and small imperfections come last. | [Simon Willison](https://simonwillison.net/2024/Sep/29/notebooklm-audio-overview/), [Latent Space](https://www.latent.space/p/notebooklm) | Our code is the critic: it lists what is wrong and the script goes back once. |
| Two hosts who always agree are boring; tension keeps people listening. | [Latent Space](https://www.latent.space/p/notebooklm) | One host is wrong, or not convinced, in every episode. The other sometimes gives in. |
| Every NotebookLM episode follows one template, and its reactions ("wow", "oh right") mean nothing. | [Linguistic study](https://arxiv.org/abs/2511.08654v1), [Heise](https://heise.de/-9971881), [MIT Technology Review](https://www.technologyreview.com/2024/10/03/1104978/people-are-using-google-study-software-to-make-ai-podcasts-and-theyre-weird-and-amazing/amp/) | A reaction must say something about what was just said. Stock phrases are counted and sent back. |
| It has four formats (deep dive, brief, critique, debate) and lengths for some of them. | [Google help](https://support.google.com/notebooklm/answer/16212820?hl=en), [9to5Google](https://9to5google.com/2025/09/02/notebooklm-audio-overview-debate/) | Styles: chat, debate, true story, exam practice. Lengths: 2, 4 and 9 minutes. |
| Listening to someone who asks deep questions taught more than listening to a lecture. Results differ between studies, and it works best when the listener does something with it. None tested audio alone. | [Driscoll et al.](https://digitalcommons.memphis.edu/facpubs/8941), [Chi et al.](https://education.asu.edu/sites/default/files/lcl/why_students_learn_more_from_dialogue.pdf) | The learner-host asks "why" and "what if", not "tell me more". At least one question goes to the listener, with real silence to think. |
| Radiolab builds an episode around one question, not around information. | [Descript on Jad Abumrad](https://descript.com/blog/article/jad-abumrads-workflow-5-steps-to-better-storytelling), [NPR on openings](https://www.npr.org/sections/npr-training/2025/05/28/g-s1-67588/how-audio-stories-begin) | Start in the middle of the question. No greeting. |
| People leave about 0.2 s between turns, in every language measured. A "no" comes later than a "yes". Half a second already sounds like doubt. | [Stivers et al.](https://pubmed.ncbi.nlm.nih.gov/19553212/), [review](https://pmc.ncbi.nlm.nih.gov/articles/PMC2705608) | Cut the silence that voice files carry and choose each gap: quick reply, normal, a beat, time to think. |
| In podcast apps people love silence trimming, a sleep timer, chapters and remembered settings, and wish for transcripts and saved moments. | [Overcast](https://apps.apple.com/nz/app/overcast-podcast-app/id888422857), [Pocket Casts](https://apps.apple.com/us/app/id414834813), [Castro review](https://www.macstories.net/reviews/castro-3-review-the-castro-youve-always-wanted/) | Sleep timer, chapters with their length, speed and place remembered, transcript. |

Not found: good studies on the best length for study podcasts. Marketing blogs disagree with each other, so the student chooses.

## Cycle 4: a tutor that finds the mistake and doesn't refuse

| Source | What we took from it |
|---|---|
| [MindShift: students didn't want Khanmigo's questions either](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either) and [Chalkbeat on the study](https://www.chalkbeat.org/2026/08/25/ai-tutoring-students-khanmigo-khan-academy-engagement-study/) | When the tutor kept refusing and asking, students stopped using it. Ours may ask first, then does the next step for them, and never refuses twice. |
| [Chalkbeat: Sal Khan reflects](https://www.chalkbeat.org/2026/04/09/sal-khan-reflects-on-ai-in-schools-and-khanmigo/) | Help has to be where the work is, not in a separate chat. So help sits on the line of the exercise. |
| [Bastani et al., PNAS 2025](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html) | Students with an unrestricted chatbot did 17% worse once it was taken away; hints largely removed the harm. The full answer is the last step, not the first. |
| [LLMs cannot spot math errors (EMNLP 2025)](https://aclanthology.org/2025.emnlp-main.553/) | Models often can't find the first wrong step, even with the solution in front of them. So code checks the lines, not AI. |
| [Stepwise verification (EMNLP 2024)](https://arxiv.org/abs/2407.09136) | Feedback gets better and invents less when a checker tells the tutor where the mistake is. The tutor receives our checker's notes. |
| [Revisiting the hint button (LAK 2026)](https://www.cs.cmu.edu/afs/cs.cmu.edu/Web/People/bmclaren/pubs/AnEtAl-RevisitingTheHintButton-LAK2026.pdf) | Clicking through hints to the answer goes with learning less. Hints come one at a time, and a step written for you is marked "with help". |
| [Refraction hint study (2014)](https://grail.cs.washington.edu/wp-content/uploads/2015/08/orourke2014hsm.pdf) | Hints that appear by themselves can hurt. Ours come only when asked for. |
| [Partly worked hints (2020)](https://arxiv.org/pdf/2010.04124) | A step done for you, with the next one yours, is harder to misuse than a full solution. |
| [Symbolab](https://apps.apple.com/us/app/symbolab-math-problem-solver/id876942533) and [Photomath](https://support.google.com/photomath/answer/14328660?hl=en) | They show their own solution. Students praise finding out where *they* went wrong, which is what the workspace does. |

Only search results and abstracts were read for some of these, not the full papers. No App Store reviews of ThetaWise were found.

## Cycle 5: games where the thinking is the game

| Source | What we took from it |
|---|---|
| [Kahoot, Blooket and Gimkit compared](https://ahaslides.com/blog/kahoot-vs-blooket-vs-gimkit/) and [another comparison](https://www.jotform.com/blog/blooket-vs-gimkit/) | "Kahoot pays for speed, Blooket for luck, Gimkit for strategy." We had speed only. Dive adds strategy without a clock. |
| [Habgood's thesis on intrinsic integration](https://eprints.nottingham.ac.uk/10385) | Put the learning in the game's own moves instead of stopping the game for a quiz. In Make the number, the sums are the moves. (We read the abstract, not the results.) |
| [Hypercorrection lasts a week, but confident errors return](https://pubmed.ncbi.nlm.nih.gov/21989771/) and [the same effect in a real course](https://pubmed.ncbi.nlm.nih.gov/29781391/) | Mistakes you were sure about get corrected best, but come back if not practised. So Dive asks how sure you are, points those mistakes out and puts missed cards back in Review. |
| [Why Wordle went viral](https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/) and [the psychology behind it](https://www.cnbc.com/2022/02/15/bite-sized-fun-the-psychology-behind-your-sudden-wordle-obsession.html) | Three minutes, the same puzzle for everyone, nothing asked of you. Hence three puzzles a day, the same for everyone on a level. |
| [Quitting Duolingo over energy](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/) and [the XP boost trap](https://androidauthority.com/duolingo-xp-boost-ux-trap-3674572) | Being stopped mid-lesson and rushing for points drive people away. No energy, no boosts, no lost streak here. |
| [Engadget on Finch](https://www.engadget.com/apps/this-self-care-virtual-pet-is-helping-me-get-my-act-together-160027169.html) and [Slate's criticism](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html) | No scolding keeps people. "Your pet misses you" messages made one writer quit. Yesterday's unfinished puzzles disappear without a word. |
| [Kao et al., CHI 2024, 1,699 players](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d) | Not knowing if you'll succeed is what pulls people in, and overloaded effects likely get in the way. One clear movement per answer. |
| [Gamification meta-analysis](https://link.springer.com/article/10.1007/s10648-025-10108-1) | Effects vary a lot by design; points and badges alone are not a safe bet. |

The search found no Reddit threads or reviews written by students themselves about these games.

## Cycle 6: bad internet

Read as search results, not full pages.

| Source | What we took from it |
|---|---|
| [Pew: teens and homework, 2018](https://www.pewresearch.org/fact-tank/2018/10/26/nearly-one-in-five-teens-cant-always-finish-their-homework-because-of-the-digital-divide/) and [Education Week on Pew 2022](https://www.edweek.org/technology/the-homework-gap-persists-tech-equity-is-one-big-reason-why/2022/06) | 17% of US teens sometimes couldn't finish homework because of their computer or internet; 22% sometimes do it on a phone. Offline isn't a rare case. |
| [Skritter forum: offline reviews lost](https://forum.skritter.com/t/syncing-after-offline-study-doesnt-work/3048) | A student cleared 160 reviews offline and lost them. Answers are written on the device first. |
| [Anki forum: losing reviews when syncing](https://forums.ankiweb.net/t/losing-review-data-when-syncing-without-warning/43493) | Two devices, and the older one wins. Ours compares times; the newer answer stays. |
| [Spotify community: offline doesn't open](https://community.spotify.com/t5/Ongoing-Issues/Users-on-Android-devices-can-t-play-content-in-Offline-mode/idi-p/7012899) | Black screen without internet although the music is on the phone. The app itself must open, not only its content. |
| [web.dev: offline UX](https://web.dev/articles/offline-ux-design-guidelines) | Say what still works in plain words, don't grey everything out, treat very slow as offline. |
| [Chrome: app shell](https://developer.chrome.com/docs/workbox/app-shell-model) and [a stale index.html bug](https://www.github.com/facebook/create-react-app/issues/7700) | Ask the internet for the page first, and replace the stored app only when all its new files are there. |
| [web.dev: storage](https://web.dev/articles/storage-for-the-web) | Safari may delete stored data after 7 days without a visit, unless the app is on the Home Screen. So offline is a convenience; the server stays the truth. |
| [Ink & Switch: local-first](https://inkandswitch.com/local-first/) | "No spinners": a known student gets in at once and the check runs behind. |

## Cycle 7: answers that feel good

Read as search results, not full pages.

| Source | What we took from it |
|---|---|
| [Kornell & Bjork 2008](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Kornell_Bjork_2008_Memory.pdf) | Students drop cards too early because they feel they know them. Our cards never leave for good, and you can't swipe one away before you've seen the answer. |
| [Successive relearning, 2022](https://journals.sagepub.com/doi/full/10.1177/09637214221100484) | Recalling a card right once on several days beats three times on one day. That's what Review already does. |
| [GoodNotes: undo for flashcards](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/48997634-enable-non-shuffle-and-an-undo-button-for-smart-fl) | People swipe by accident before they have read the card. |
| [Anki: correct a mistaken answer](https://forums.ankiweb.net/t/ability-to-correct-a-mistaken-response-on-previous-card/67960), [undo in AnkiWeb](https://forums.ankiweb.net/t/add-undo-button-when-reviewing-in-ankiweb/70304.md) | Many threads ask for this one button. We had none. |
| [Anki: gestures by accident](https://forums.ankiweb.net/t/prevention-of-gesture-detection-on-ankidroid/66548.md) | Up and down must still scroll; a short pull springs back. |
| [Juul & Begy: juicy feedback](https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf) and [KIT: too much feedback](https://publikationen.bibliothek.kit.edu/1000171104/152952099) | People like lively feedback but can do worse with it, and too much lowers motivation. One soft sound per answer, no shaking, no fireworks per card. |
| [Khan Academy: clashing sounds](https://support.khanacademy.org/hc/de/community/posts/41797151480205/comments/41928668252301) | Only one sound at a time. |
| [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) | Everything a swipe does also has a button and a key. |

## Cycle 8: lessons you do something in

Read as search results, not full pages.

| Source | What we took from it |
|---|---|
| [Desmos: show what an answer means](https://blog.desmos.com/articles/friday-fave-march-8), [Dan Meyer on computer feedback](https://danmeyer.substack.com/p/computer-feedback-that-helps-kids) and [their guide](https://blog.desmos.com/articles/desmos-guide-to-building-great-digital-math-2021/) | A cross says nothing. Ours says "Where you stopped it is 6, and we want 4", and the student goes on from their own place. |
| [Reviews of Brilliant](https://uk.trustpilot.com/review/brilliant.org?page=3) | People love lessons they do with their hands. They complain about charges, not about the lessons. |
| [Active strategies in video, 54 studies](https://www.scribd.com/document/924187808/Active-Learning-Strategies-in-Video-Learning-a-Meta-Analysis) and [a newer study citing g = 0.52](https://link.springer.com/article/10.1007/s40593-025-00481-x) | Doing something beats watching, but only if it is about the idea itself. So the question uses the picture just explained. |
| [Fractions on a number line](https://pmc.ncbi.nlm.nih.gov/articles/PMC5074569), [how feedback helps](https://pubmed.ncbi.nlm.nih.gov/26667628/) and [a study that found no gain](https://sites.temple.edu/cognitionlearning/files/2021/08/Tian-et-al-2021.pdf) | Placing numbers helps when the child sees where theirs landed. Without feedback it did nothing. Results are not all positive. |
| [Khan Academy: graphs everyone can use](https://blog.khanacademy.org/rebuilding-graphs-for-accessibility-inside-khan-academys-inclusive-design/) and [JSXGraph](https://jsxgraph.uni-bayreuth.de/home/docs/accessibility) | The point also moves with the arrow keys and says its place to a screen reader. |
| [Colour in German grammar](https://kuscholarworks.ku.edu/handle/1808/10026) and [Colourful Semantics](https://www.structural-learning.com/post/colourful-semantics-a-teachers-guide) | Same job, same colour. Weak evidence (a dissertation, a practice site), and colour can pull attention from the meaning, so the sentence stays readable as a whole. |
| [Recall after a recorded lecture](https://pmc.ncbi.nlm.nih.gov/articles/PMC4731506) and [Karpicke's review, 2025](https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf) | Saying it from memory wins after a week, not right away. A podcast now asks "What stuck?" before it shows the main points. No study tested podcasts. |

Not found: students' own complaints about NotebookLM's videos, or a study of why students stop watching.

## Cycle 9: an Android app that behaves like one

Read as search results; the plugin's own code was read in full.

| Source | What we took from it |
|---|---|
| [Supabase: deep links in mobile apps](https://supabase.com/docs/guides/auth/native-mobile-deep-linking) and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) | An address like `com.brainwave.app://signin` works, but only if it is on the list. Otherwise Supabase quietly uses the website. |
| [Ionic forum: Supabase and Google in Capacitor](https://forum.ionicframework.com/t/setting-up-supabase-google-oauth-with-capacitor-android/234165) | Others got stuck on exchanging the code. The secret must survive Android closing the app. |
| [Capgo: native Google sign-in](https://capgo.app/docs/plugins/social-login/supabase/google/android/) | The other way: Google's own account picker. Nicer, but needs keys and settings at Google for every build. Maybe later. |
| [Privy: sign-in with Capacitor](https://docs.privy.io/recipes/capacitor-oauth.md) | Prefers https links to the app. Those need a file on the live site and the app's signing key, which doesn't exist yet. |
| [Downloads in a web view](https://proandroiddev.com/blob-downloads-not-working-in-android-web-view-heres-the-real-fix-243144a2a426) and [Capgo's printer](https://capgo.app/docs/plugins/printer/getting-started/) | Downloads and `window.print()` do nothing there. Android's own printing takes about 20 lines, so no extra plugin. |
| [Google Play policies](https://developer.android.com/distribute/play-policies) | Still to read before publishing: rules for AI content and for children. |


## Cycle 10: the first visit

Read as search results, not full pages.

| Source | What we took from it |
|---|---|
| [NN/g: empty states](https://nngroup.com/articles/empty-state-interface-design) | An empty page should say what's going on and lead to the main task. That usually works better than a forced tutorial. |
| [NN/g: mobile onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/) | Swipe-through introductions get skipped and didn't help people do tasks. So: no tour. |
| [Smashing Magazine: empty states in onboarding](https://smashingmagazine.com/2017/02/user-onboarding-empty-states-mobile-apps) | Teams design the full page and forget the empty one. We did too. |
| [Duolingo's tests](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) | Letting people try a lesson before anything else raised daily users by about 20% (the company's own number). |
| [Fullstory: in-app onboarding](https://www.fullstory.com/blog/in-app-onboarding/) and [a playbook on sample data](https://supademo.com/content/activation) | Start with the one action that shows the value; mark samples clearly and make them easy to remove. Opinions of companies, no study. |
| [Turbo AI's first minutes](https://screensdesign.com/showcase/turbolearn-ai-note-taker) | Account, then a rating request, then a paywall, before the first notes. We do the opposite. |
| [Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/) | The content of the example lecture. The search confirmed the design and the direction; the percentages are the ones already used in the English podcast example. |
| [Google Play: AI content](https://support.google.com/googleplay/android-developer/answer/14094294) | Students must be able to report a bad AI answer without leaving the app. We don't have that yet. |
| [Google Play: families](https://support.google.com/googleplay/android-developer/answer/9893335) and [deleting accounts](https://support.google.com/googleplay/android-developer/answer/13327111) | Stricter rules if children under 13 are in the audience. Deleting an account must also work from a web page; `/delete-account` exists. |

Not found: what students themselves say about their first minutes in such apps (no Reddit results).

## Cycle 11: reporting mistakes, and privacy

Read as search results, except OpenRouter's documentation and its public model list, which were opened.

| Source | What we took from it |
|---|---|
| [Google Play: AI-generated content](https://support.google.com/googleplay/android-developer/answer/13985936) and [its explanation](https://support.google.com/googleplay/android-developer/answer/14094294) | Reporting must work without leaving the app, and reports should be used to improve the filters. |
| [Android developers' blog](https://android-developers.googleblog.com/2024/06/enabling-safe-ai-experiences.html?hl=en) | The same rule, for text, pictures and video. |
| [Study of feedback on AI features](https://arxiv.org/abs/2602.01405) | People look for a way to report in the chat itself. A button that says only "Report" confuses; so ours says "Report a mistake". |
| [CHI 2026: better feedback for AI](https://arxiv.org/pdf/2610.02631) and [Adobe's summary](https://business.adobe.com/uk/blog/better-ai-requires-better-human-collaboration) | Free text is often just "wrong". So: a short list of reasons first, and the reported text is sent along. |
| [Duke student survey](https://ctl.duke.edu/caradite/ai-student-survey/ai-accuracy-and-limitations/) | Most students say AI gives wrong answers. |
| [UNSW law tutor](https://www.unsw.edu.au/newsroom/news/2025/05/researchers-created-chatbot-teach-law-class-AI-messed-up) | 40 to 54% of the talks had at least one wrong or misleading remark. |
| [StudyFetch reviews](https://at.trustpilot.com/review/studyfetch.com?page=5) | An audio recap that made things up instead of using the student's notes. |
| [ICO children's code: transparency](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/4-transparency/) | Short, clear, in words that suit the age, and a small explanation at the moment data is used (the line above the note in the report form). |
| [OpenRouter: zero data retention](https://openrouter.ai/docs/guides/features/zdr.md), [routing](https://openrouter.ai/docs/guides/routing/provider-selection.md), [video](https://openrouter.ai/docs/guides/overview/multimodal/videos.md) | By default requests may go to services that keep data and train on it. Google may keep text that its safety check flags for up to 90 days. YouTube links work only through AI Studio. |

Not found: Reddit threads, or how Duolingo and Khanmigo handle reports.

## Cycle 12: what stays after a video or a podcast

Read as search results and abstracts, not as whole papers.

| Source | What we took from it |
|---|---|
| [Yong & Lim 2016, lecture videos](https://pmc.ncbi.nlm.nih.gov/articles/PMC4731506) | Watching again was better at once; recalling was better a week later. So the cards come with the video and return in Review. |
| [Student thesis, grades 5 and 6](https://studenttheses.uu.nl/handle/20.500.12932/627) | One round of recall after an instruction video made no difference. A small study, but a reason not to promise too much, and to bring cards back more than once. |
| [Meta-analysis of prequestions, 2024](https://doi.org/10.3758/s13423-023-02353-8) and [Toftness et al.](https://pure.royalholloway.ac.uk/files/30437641/JARMAC_Toftness_et_al.pdf) | Questions seen before learning help (g ≈ 0.54 for what they ask about; less in realistic lectures). So the questions stand under the player from the start, with the answers closed. |
| [Matuschak: writing prompts](https://andymatuschak.org/prompts/) and [Wozniak's rules](https://www.supermemo.com/en/archives1990-2015/articles/20rules) | One small question per card, a short answer, and a question that makes sense months later. The server asks for that, and the app drops cards that say "in the video". |
| [NotebookLM flashcards](https://blog.google/technology/google-labs/notebooklm-app-quizzes-flashcards/) and [a test of them](https://tech.yahoo.com/ai/articles/notebooklm-now-flashcards-quizzes-help-231352341.html) | Cards are a separate tool next to the audio, and sometimes too simple or slightly off. Ours belong to the episode, and their maths is checked. |
| [Snipd](https://apps.apple.com/us/app/id1557206126) | People want to keep moments of a podcast, but often send them to another app to repeat them. Ours stay in the app. |
| [Meta-analysis of segmenting, 2018](https://www.doi.org/10.1007/S10648-018-9456-4) and [interaction in videos](https://link.springer.com/article/10.1007/s40593-025-00481-x) | Videos in parts, with something to do in them, teach better. We have both. |
| [Self-explanation prompts, 2024](https://link.springer.com/article/10.1007/s11251-024-09693-5) | They can cost effort without a gain. So no extra "explain it yourself" box. |
| [Errors in AI podcasts](https://www.futurity.org/ai-generated-podcasts-3323312/) | The mistakes were near the end. Idea for later: check the last part of a script against the source. |
| [heise on AI podcasts](https://heise.de/-9971881) | Too much banter annoys. Our checks already count empty reactions. |

Not found: a direct comparison of flashcards that come with a video against other ways to review.

## Cycle 13: getting started

Read as search results, not full pages. No Reddit threads came up.

| Source | What we took from it |
|---|---|
| [Monash](https://www.monash.edu/student-academic-success/goal-setting-and-time-management/strategies-to-avoid-procrastination) and [Stanford](https://ctl.stanford.edu/students/getting-started-tasks) | The first minutes are the hardest part. So the first question is already on Home, not behind a button. |
| [Why people like Wordle](https://www.cnbc.com/2022/02/15/bite-sized-fun-the-psychology-behind-your-sudden-wordle-obsession.html) | Small, once a day, and then it is over. We took the end, not the "chain" that makes people afraid to miss a day. |
| [Duolingo users on XP boosts](https://androidauthority.com/duolingo-xp-boost-ux-trap-3674572), ["streak creep"](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification) and [a study of misuse](https://arxiv.org/pdf/2203.16175) | Boosts and streaks turn into stress, and people chase points instead of learning. The warm-up counts nothing across days and says nothing about days missed. |
| [Interleaving, 59 studies](https://pubmed.ncbi.nlm.nih.gov/31556629/) | Mixing helps moderately (g = 0.42), less in maths, and not clearly for word lists. So we mix lectures, but promise nothing. |
| [Prequestions in a STEM class](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5655599/) | Questions before new material added nothing there; recalling what was taught did help. So the warm-up asks only about what the student already has. |
| [Little & Bjork: wrong answers that compete](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2017/01/LittleBjorkMC2014.pdf) | Multiple choice helps when the wrong answers are plausible. Ours come from the same lecture, never from another subject. |
| [Anki: hundreds of cards after a break](https://forums.ankiweb.net/t/proposal-backlog-recovery-planner-to-prevent-user-churn-burnout/70487) and [the same at Mochi](https://forum.mochi.cards/posts/412) | "So large that I simply stop reviewing." Three is always three, however many are waiting. **Not done yet:** a gentle way back into a big Review pile. |
| [Reviews of Elevate](https://apps.apple.com/app/875063456) | People use it as a morning warm-up instead of scrolling; they complain that it repeats itself and about charges. |

Not found: a study of whether a few easy questions first make students study longer.

## Cycle 14: what students need from a tutor

Read as search results, not full pages. Nothing useful came up about students losing chats in study apps, so that part rests on using our own app.

| Source | What we took from it |
|---|---|
| [NBER: Khanmigo in 18 schools, two years](https://www.nber.org/papers/w35620), [Chalkbeat](https://www.chalkbeat.org/2026/08/25/ai-tutoring-students-khanmigo-khan-academy-engagement-study/) | The median student wrote on a third of the days they practised. Most messages were bare answers or taps on ready-made replies. Many left when the tutor only asked back. So: quick replies, and "Do the next step with me" is one of them. |
| [Khan Academy's own lessons](https://blog.khanacademy.org/?p=21314) | Help should come at the moment it's needed, not wait for a perfect question. We already offer "Why is my answer wrong?" right after a wrong quiz answer. |
| [Asking for help well, CMU](https://pact.cs.cmu.edu/koedinger/pubs/Roll,%20Aleven,%20McLaren%20&%20Koedinger%202007.pdf), [abusing hints](https://learnlab.org/research/wiki/index.php/Help_abuse) | Some students never ask, others tap for hints until the answer appears. The hint button asks the tutor for one step up, not for the answer. |
| [Shih, Koedinger, Scheines 2008](https://www.cmu.edu/dietrich/philosophy/docs/scheines/Shih_Koedinger_Scheines_2008_EDM.pdf) | Seeing the last hint can work like a worked example. So we don't block it. |
| [AI without limits, PNAS 2025](https://papers.ssrn.com/abstract=4895486) | Students with plain AI did 17% worse once it was taken away; a tutor that gives hints largely avoided that. "Tutor me" stays the default. |
| [ChatGPT study mode](https://openai.com/index/chatgpt-study-mode/), [tried by Edutopia](https://www.edutopia.org/article/putting-chatgpts-study-mode-through-its-paces/) | It becomes too much text as the question gets harder. Ours keeps to one idea and one question. |
| [NN/g: controls around the prompt](https://www.nngroup.com/articles/prompt-controls-genai/) | Buttons near the message box save typing and show what is possible. |
| [Smashing: stable streaming](https://smashingmagazine.com/2026/05/designing-stable-interfaces-streaming-content/), [ChatGPT users](https://community.openai.com/t/option-to-stop-auto-scrolling-while-chatgpt-is-responding/1397872) | People hate being pulled down while reading. The page follows only until the question is at the top, and stops when they scroll. |
| [A professor's lost chats](https://www.windowscentral.com/artificial-intelligence/openai-chatgpt/chatgpt-erased-two-years-of-a-professors-work-with-one-click-and-there-was-no-way-back) | One click, no way back. Deleting here can be undone, and "New chat" never erases. |

## Cycle 15: can you trust a video or podcast made from your lecture?

Read as search results; most of the pages themselves were blocked here.

| Source | What we took from it |
|---|---|
| [Pitt: AI podcasts about Mars papers](https://www.pittwire.pitt.edu/features-articles/2026/02/17/ian-flynn-notebooklm-podcasts-agu-perspectives), [Futurity](https://www.futurity.org/ai-generated-podcasts-3323312/) | Mistakes sat mostly near the end, and someone who isn't an expert doesn't notice. So every chapter must rest on the lecture, not only the opening. |
| [SAN: news turned into AI audio](https://san.com/cc/when-ai-converts-news-to-audio-tone-and-truth-can-shift/) | Audio added a label that wasn't in the source and missed satire. Showing the original words lets people judge. |
| [NotebookLM in medical teaching](https://arxiv.org/abs/2505.01955) | It can't tell that an upload itself is wrong. So we say "in your lecture", never "this is true". |
| [Verified quotes, DeepMind](https://arxiv.org/pdf/2203.11147) | A program can check that a quote is word for word. That is how ours are checked, not by asking the AI again. |
| [NeMo fact checking](https://docs.nvidia.com/nemo/guardrails/configure-guardrails/guardrail-catalog/fact-checking.md) | An AI checking itself is only as good as the model, and costs another call. |
| [Times Higher Education survey](https://www.timeshighereducation.com/node/742988) | 85% of students have met AI errors, under half check regularly. Checking has to be one tap. |
| [NotebookLM video overviews, tried by a teacher](https://aigoestocollege.substack.com/p/notebooklm-gets-even-better-video), [Google](https://blog.google/technology/google-labs/notebooklm-video-overviews-studio-upgrades/) | They miss the point unless you say what to focus on. So the question "What should it be about?" comes first, with answers ready to tap. |
| [Muller: videos that start from the mistake](https://thejournal.com/articles/2015/05/05/watching-videos-does-not-necessarily-lead-to-learning.aspx) | Clear videos feel good and teach little; those that take up the wrong idea teach more. So "What I got wrong" tells the AI to explain why the mistake is tempting. |
| [Expertise reversal, meta-analysis](https://d-nb.info/1398457086/34) | Help that lifts beginners can slow down others. So the focus is a choice, never automatic. |
| [Apple Podcasts transcripts](https://support.apple.com/en-ca/127831) | Tapping a line to jump there is something people already know. |
| [TheoremExplainAgent](https://arxiv.org/abs/2502.19400), [Code2Video](https://arxiv.org/abs/2510.01174) | AI-made lessons fail more on layout than on words. Our layout is done by code. |

Not found: a measured error rate for AI audio overviews.

## Cycle 16: the weeks before an exam

Read as search results, not full pages. No Reddit threads came up.

| Source | What we took from it |
|---|---|
| [Pychyl, Morin and Salmon on study plans](https://learningspaces.dundee.ac.uk/asc/?p=1412) (as reported in search results; 32 students) | Students who put things off planned as realistically as the others, but started later and did less. So the plan mustn't scold; it moves what's left to the days left. |
| [Dundee: planning](https://learningspaces.dundee.ac.uk/asc/?p=1412), [Twente](https://www.utwente.nl/en/stories/student/328827/planning-101-how-to-make-a-study-planning-you-will-actually-stick-to) | Not finishing a plan is demoralising, and people keep rewriting it. The app does the rewriting. |
| [Blueprint: behind on the MCAT plan](https://blog.blueprintprep.com/mcat/how-to-get-back-on-track-when-you-fall-behind-on-your-mcat-study-timeline/), [USMLE](https://blog.blueprintprep.com/medical/falling-behind-on-your-usmle-study-plan-heres-how-to-save-it/) | Don't cram everything you missed into one day; often the plan is simply too full. From four lectures a day on, the plan says so. |
| [Runna, tried by a designer](https://uxdesign.cc/garmin-has-all-my-data-so-why-did-runna-build-me-a-better-training-plan-915f4ff316b5), [Garmin Coach](https://the5krunner.com/garmin-features/training/garmin-coach/) | Runners like a plan that adapts after missed sessions, and dislike one they can't correct by hand. Ours adapts by itself, and every tick can be changed. |
| [Cepeda et al. 2009](https://home.cs.colorado.edu/~mozer/Research/Selected%20Publications/reprints/Cepedaetal2009.pdf), [Cohen et al. 2013](https://gwern.net/doc/psychology/spaced-repetition/2013-cohen.pdf) | Spread out beats massed; the best gap depends on how far away the exam is. Our plan spreads lectures and reviews cards from day two. |
| [Successive relearning, 2023](https://link.springer.com/article/10.1007/s10648-023-09809-2) | Recalling beats rereading. So once all lectures are done, today offers a practice exam instead of nothing. |
| [My Study Life reviews](https://justuseapp.com/en/app/910639339/my-study-life-school-planner/reviews) | People who trusted a planner for years were angry about lost data after an update. A planner that forgets is worse than none. |
| [web.dev: offline](https://web.dev/articles/offline-ux-design-guidelines), [Expensify's offline rules](https://github.com/Expensify/App/blob/main/contributingGuides/OFFLINE_UX.md) | Let people go on, keep the change, and only speak up when the server really refuses. |

Not found: a study on testing against restudying in exactly the last days before an exam.

## Cycle 17: look and feel

Read as search results, not full pages.

| Source | What we took from it |
|---|---|
| [Why recaps get shared](https://www.marketingbrew.com/stories/wrapped-style-recaps-spotify-strava-embark-granola), [nobody cares about your Strava year](https://dasz.substack.com/p/nobody-cares-about-your-strava-year) | People like a story about themselves, not a chart with totals. So "Your week" now begins with what stuck, and shows the actual card. |
| [Finch, reviewed in Slate](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html) | Loved for its character, but one reviewer felt guilty about unticked goals. So nothing here says what you didn't do. |
| [Apple Design Awards 2026](https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/) | A winner is praised for one short moment of reflection. One card you still know is ours. |
| [Duolingo's redesign](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655) | Moving everything around makes long-time users angry. So we take away repeats and leave the places alone. |
| [Quizlet reviews](https://ca.trustpilot.com/review/www.quizlet.com?page=4) | Ads, and it's hard to find only your own cards. |
| Emotional design: [meta-analysis, Brom 2018](https://artemis.ms.mff.cuni.cz/main/papers/emodesign_manuscript_1rev_180928_FINAL_norev.pdf), [review 2024](https://link.springer.com/article/10.1007/s10639-024-12823-8) | Friendly shapes and colours help motivation; the effect on learning is modest and disputed. Looks alone aren't a learning feature. |
| [Material on sound](https://m2.material.io/design/sound/applying-sound-to-ui.html), [Google on earcons](https://developers.google.com/assistant/conversation-design/earcons) | Silence matters as much as sound; keep big sounds for rare moments. We add none this time. |
| View transitions: [React Router](https://reactrouter.com/how-to/view-transitions), [web.dev](https://web.dev/articles/designing-view-transitions), [slow in WebKit with many elements](https://bugs.webkit.org/show_bug.cgi?id=274595), [Shopify: cancel them on a tap](https://shopify.dev/docs/storefronts/themes/best-practices/performance/cancel-view-transitions-on-interaction) | Nice, but they hold up taps and are slow on weak phones. We keep our short CSS fade. |
| What looks AI-made: [21st.dev](https://21st.dev/blog/website-not-look-ai-generated), [Hacker News](https://news.ycombinator.com/item?id=49290499) | Cards inside cards, chips everywhere, number tiles, copy that fits any site. The four number tiles and the row of chips on Home are gone. |

## Cycle 18: drawings that can't be wrong

- Language models "can draw geometry diagrams that look right but are actually wrong". What works: the model describes the construction, and a program computes the points ([Chen & Stein, AIME-Con 2026](https://aclanthology.org/2026.aimecon-main.75/)). → Exactly what `shared/figure.ts` does.
- The mistakes in AI-made maths drawings for schools: things off the page, wrong names on angles, wrong proportions ([DiagramIR, 2025](https://arxiv.org/abs/2511.08283)). → We compute the layout too, and compare every number with the drawing.
- Models also explain geometry wrongly, for example mixing up inscribed and circumscribed circles ([ICERI 2025](https://library.iated.org/view/PRIBYL2025WHE)). → Code can't check spoken sentences. That stays a risk; "Report a mistake" is there for it.
- Drawing tools that keep geometry true help students (107 studies, d ≈ 0.63: [2024 meta-analysis](https://link.springer.com/article/10.1007/s10639-024-13008-z)). Animation alone does much less (46 studies, g ≈ 0.23, from the same search; read in a summary only). → Move only what explains something.
- Common errors with Pythagoras: which side is the long one, and which facts belong to the drawing ([Bolema 2024](https://www.scielo.br/j/bolema/a/wd97pKjzkcD66Nm6vSF9pwC/?lang=en)). → The long side has its own colour; the lesson shows a corner that isn't square.
- 3Blue1Brown's tool has a camera that pans and zooms as a scene of its own ([Manim](https://github.com/ManimCommunity/manim), [demo](https://www.3blue1brown.com/lessons/manim-demo/)). → When more is drawn on a figure, it moves back to make room instead of being replaced.
- Questions inside a video are being compared with questions after it in several courses ([2024](https://link.springer.com/article/10.1007/s10758-024-09746-1), [ACSME 2025](https://openjournals.library.sydney.edu.au/IISME/article/view/21175)). I found no study about keeping the drawing in sight. → Our decision comes from trying it: we asked "how many tiles?" and hid the tiles.
- NotebookLM's video overviews were called "useful but rather dull PowerPoint presentations" ([TechRadar](https://www.techradar.com/ai-platforms-assistants/gemini/i-tried-using-notebooklms-new-ai-video-overviews-and-ended-up-with-some-usefully-informative-but-rather-dull-powerpoint-presentations)); you can't change a video once it's made ([help page](https://support.google.com/notebooklm/answer/16454555)).
- Maps, for later: animated maps help people see how something spreads, not exact amounts ([Penn State](https://courses.ems.psu.edu/geog486/node/916)). The outlines from [Natural Earth](https://www.naturalearthdata.com/about/) are public domain, and `world-atlas` on npm (ISC) has them small. A lesson with a map scene is a good next step for history and geography.

## Cycle 19: where it happened

- Language models know roughly where cities are, but not exactly, and they make steady errors: tested on Innsbruck, one model was always too far north ([2025](https://arxiv.org/pdf/2506.00203)); 14 models were compared in [GPSBench, 2026](https://arxiv.org/html/2602.16105v1); older test: [2023](https://arxiv.org/html/2310.13002v1). → The server checks every place against the outline of its country. A missing minus or swapped numbers can't get through; an error of a few km can, and nobody sees it at this size.
- Interactive maps helped 7th graders more than paper maps, and helped history students with order and place; the studies are small ([Cartographic Perspectives](https://cartographicperspectives.org/index.php/journal/article/download/1781/2521?inline=1), [2025](https://e-journal.hamzanwadi.ac.id/index.php/fhs/article/view/34492)). I found no good study about remembering for long.
- Maps are what Vox and Johnny Harris build their most watched explainers on ([Study Breaks](https://studybreaks.com/college/johnny-harris-mapping-history)). Moving maps catch the eye but make exact reading harder ([StoryMaps](https://storymaps.arcgis.com/stories/0771bda76965451c9df8dd2d0759f9fd)). → The map moves only to make room, then stands still. A bar shows the distance.
- Coastlines: [Natural Earth](https://www.naturalearthdata.com/about/), public domain, through [world-atlas](https://github.com/topojson/world-atlas) (ISC licence).
- Facts for the lesson about Tambora: eruption in April 1815, heard 2,600 km away, about 0.4–0.7 °C colder in 1816 ([eruption](https://en.wikipedia.org/wiki/1815_eruption_of_Mount_Tambora), [year without a summer](https://en.wikipedia.org/wiki/Year_Without_a_Summer), [review of the science](https://climate.envsci.rutgers.edu/pdf/RaibleTambora_wcc407.pdf)). The lesson says "two thousand kilometres" and "about half a degree". That the droplets stay "a year or more" is general knowledge about large eruptions; I didn't find it in these sources.

## Cycle 20: learning places by finding them

- Being tested on a map beats looking at it again, also when you must draw it later ([Carpenter & Pashler 2007](https://escholarship.org/uc/item/6hp881r6)); and it carries over to other questions about the map ([Carpenter & Kelly 2012](https://www.doi.org/10.3758/S13423-012-0221-2), who also describe the same for city names in Rohrer 2010). → You place the city first and see the answer after.
- Worldle grew because every wrong guess says how far and which way, there is one short puzzle a day, and people feel they learn something real ([Digital Trends](https://digitaltrends.com/gaming/wordle-spin-off-worldle-tests-your-geography-knowledge), [UC Merced](https://studyabroad.ucmerced.edu/content/worldle-geography-themed-wordle-daily-game), [Thinky Games](https://thinkygames.com/reviews/worldle-a-treasure-trove-for-geography-nerds/)). What annoys: countries that are "just lumps". → We ask for cities, not outlines.
- Small places can't be hit on a world map; choosing a region first solves it ([Albert](https://www.albert.io/blog/map-quiz/)). → The first tap comes closer.
- Nearly everybody puts Europe too far south and South America too far west ([National Geographic](https://www.nationalgeographic.com/culture/article/all-over-the-map-mental-mapping-misconceptions), [Friedman & Brown 2000](https://sites.ualberta.ca/~nrbrown/pubs/FriedmanBrown2000a.pdf)). → "New York is almost exactly as far north as Madrid", worked out by code.
- 80 Days used the real Earth because "Delhi or Moscow?" means something to everybody from the start ([GameGene](https://gamegene.app/en/library/records/claims/f044b86f-c22a-47fe-beb5-b19f9bdc927c)).
- Data: [IANA time zone database](https://www.iana.org/time-zones) (public domain) for where cities are, [Unicode CLDR](https://cldr.unicode.org/) for their names.
- Not found: reviews by students about map quizzes on phones.

## Cycle 21: where older students go wrong in maths

Read as search results and summaries, not full papers. No source gave trustworthy percentages.

- **Derivatives.** Students forget the inside (sin 3x → cos 3x), know each rule but don't see when it applies, swap the order or sign in the quotient rule, and stumble over roots and powers underneath ([chain rule errors, UiTM](https://appspenang.uitm.edu.my/sigcs/2024-2/Articles/20244_ChainRuleErrorsInCompositeFunctionDifferentiation.pdf), [Grade 12 case study](https://ejournal.umm.ac.id/index.php/MEJ/article/view/33081), [Siyepu 2015](https://link.springer.com/article/10.1186/s40594-015-0029-5), [South African Journal of Science](https://sajs.co.za/article/view/5008/7335), [Nipissing University](https://calculus.nipissingu.ca/mistakes.html), [Magoosh on AP Calculus](https://magoosh.com/hs/ap/ap-calculus-ab-mistakes-avoid)). → Each of these is a named mistake, and the first hint asks *which* rule fits before saying how it goes.
- **Two equations.** Signs get lost when subtracting a whole equation, one part is left out when multiplying, a bracket is forgotten when putting one into the other ([CodeSignal](https://codesignal.com/learn/courses/solving-systems-by-elimination/lessons/eliminating-by-subtracting-1), [Mathnasium](https://www.mathnasium.com/math-centers/newcity/news/solving-systems-of-equations-elimination-method), [Varsity Tutors](https://www.varsitytutors.com/practice/subjects/8th-grade-math/help/solve-systems-of-linear-equations), teaching pages rather than studies). → Three named mistakes, and the answer is put back into both equations at the end.
- **Students about the apps.** Reviews praise finding out where they misunderstood; they complain about steps behind a paywall and about answers without steps ([Symbolab](https://apps.apple.com/us/app/symbolab-math-problem-solver/id876942533), [Photomath](https://apps.apple.com/gb/app/photomath/id919087726)). → Ours checks the student's own lines, free.

## Cycle 22: a podcast that hears you

Read as search results and abstracts, not full papers.

- **Questions inside a podcast help weeks later.** 137 trainee doctors heard the same podcast with or without questions in it. Right after listening there was no clear difference; on the later test the group with questions scored 5.6 points higher ([trial, 2020](https://pubmed.ncbi.nlm.nih.gov/32317122/)). One topic and adults, so a hint rather than a proof. → Every episode asks, and the answer can be tapped.
- **The question must be about the content**, not a break: only recalling the lesson itself helped with what came next ([video lecture study, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11965562)). The same idea works for students of different colleges in an online lecture ([703 students, 2025](https://www.mdpi.com/2076-328X/15/5/668)), and testing took less time than watching again ([pharmacy students](https://pmc.ncbi.nlm.nih.gov/articles/PMC6920633)). → The answers to choose from are the mistakes listeners really make.
- **Quizzes around podcasts explained more of the test result than sitting in the lecture** ([JMIR 2015](https://www.jmir.org/2015/9/e223/)); that study can't show what caused it.
- **NotebookLM lets you join by voice** ([Google help](https://support.google.com/notebooklm/answer/16212820)); reviewers like the banter during a commute ([G2](https://www.g2.com/products/google-notebooklm/reviews)). → We have "Raise your hand" for that. What was missing is the other direction: the hosts asking you.
- **Podcast apps** are loved for cutting silence, a calm screen and never failing ([Overcast](https://apps.apple.com/us/app/overcast/id888422857), [Pocket Casts](https://apps.apple.com/app/414834813), [TechRadar](https://techradar.com/computing/websites-apps/i-love-podcasts-passionately-which-is-why-this-is-my-must-have-app)). → So the episode never stops and waits for a tap.

## Cycle 23: speed on weak phones

Read as search results and summaries, not full pages.

- **Losing work and freezing get the angriest reviews** of learning apps ([Unstar on education apps](https://unstar.app/blog/education-learning-app-reviews-what-students-teachers-complain-about-2026), [why people uninstall](https://unstar.app/blog/why-users-uninstall-apps-top-reasons-2026); a company blog, so a direction and not a measurement). → Checked first: a recording survives a closed tab, no connection, a full phone and a microphone that stops. That was already built and tested.
- **A tap should be answered within 200 ms; over 500 is poor** ([web.dev on INP](https://web.dev/articles/inp), [how to improve it](https://web.dev/articles/optimize-inp)). → Our tool measures it on every main page.
- **Duolingo**: the app got 5–10% slower every month just by adding features; most of its learners use Android, and its boss follows the app on an entry-level phone. Moving work out of the way of the start saved 1.5 seconds ([2021 case study](https://android-developers.googleblog.com/2021/08/android-app-excellence-duolingo.html), [Duolingo's own post](https://blog.duolingo.com/android-app-performance)). → Measure again every few cycles, also with a student who has a lot of data.
- **Big collections are where study apps slow down**: typing in Anki lags with large decks or long notes ([AnkiDroid group](https://groups.google.com/g/anki-android/c/UY2InsY0FuE), [Anki forum](https://forums.ankiweb.net/t/browser-extremely-laggy-for-cards-that-contain-fields-with-copious-information/9599)). → `--heavy`, and that is where the freeze was.
- **Notta** has trouble with long files and some users split their recordings ([G2](https://www.g2.com/products/notta/reviews)); a **Turbo AI** user lost a recording that took too long ([JustUseApp](https://justuseapp.com/en/app/6502794561/turbolearn-ai-note-taker/reviews)). No reviews found about slow transcripts.
- **The browser can skip what is far off the screen** ([web.dev](https://web.dev/articles/content-visibility), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/content-visibility)); it stays there for screen readers. In Safari, searching the page may miss it ([WebKit bug](https://bugs.webkit.org/show_bug.cgi?id=283846)).
- **React can answer the typing first and draw the list after** ([useDeferredValue](https://react.dev/reference/react/useDeferredValue)).
- **Waiting**: 0.1 s feels like your own doing, after 1 s you notice, after 10 s you leave ([Nielsen Norman](https://www.nngroup.com/articles/website-response-times/)). Grey placeholder shapes don't reliably feel faster than a spinner; studies disagree ([summary](https://gautamkhorana.com/blog/skeleton-loading-vs-spinners/)). → One calm picture of Wave, and less to wait for.

## Cycle 24: chemistry that can be seen

Read as search results and summaries, not full papers.

- **Balancing right is not understanding.** 65% of high-school students balanced the burning of methane correctly, but more than half of those couldn't draw the particles ([University of Minnesota](https://experts.umn.edu/en/publications/a-qualitative-report-of-the-ways-high-school-chemistry-students-a/), [paper](https://pubs.rsc.org/en/content/articlehtml/2010/rp/c005465h)). → The app draws every molecule of the equation and counts.
- **The small number and the number in front get mixed up** ([study](https://pubs.rsc.org/en/content/articlehtml/2012/rp/c2rp00015f)). → The question in the example lesson is about exactly that; the numbers in front are yellow.
- **Moving particles help, but unevenly, and some wrong ideas stay** ([2012](https://pubs.rsc.org/en/content/articlehtml/2012/rp/c2rp20048a), [2017](https://pubs.rsc.org/en/content/articlehtml/2017/rp/c6rp00240d)). Real reactions don't go "all atoms apart, then together" ([AACT](https://teachchemistry.org/classroom-resources/animation-activity-limiting-reactant)). → The AI is told that the picture shows what goes in and comes out, not the steps between.
- **PhET** first helps with counting pictures, then a game moves students past them ([teacher's guide](https://phet.colorado.edu/files/teachers-guide/balancing-chemical-equations-html-guide_en.pdf)); a study with 197 students found it helped ([RSC Education](https://edu.rsc.org/education-research/how-phet-simulations-help-students-with-abstract-concepts/4020709.article)). → Counting under the picture; a game is an idea for later.
- **Burning seems to make things vanish, and gases seem to weigh nothing** ([RSC Education](https://edu.rsc.org/resources/students-ideas-about-open-system-chemical-events-beyond-appearances/4017791.article), [middle school study](https://www.ejmste.com/download/misconceptions-among-middle-school-students-regarding-the-conservation-of-mass-during-combustion-5495.pdf), [2014](https://pubs.rsc.org/en/content/articlehtml/2014/rp/c4rp00089g)). → That is the puzzle of the example lesson.
- **Many take table salt for a molecule** ([RSC Education](https://edu.rsc.org/ionic-bonding/ionic-bonding-true-or-false-chemical-misconceptions-ii/1095.article)). → Salts are ions side by side with their charges and no line between them.
- **Colours**: chemistry has a convention ([CPK](https://en.wikipedia.org/wiki/CPK_coloring)); letters must stand beside colour ([Illinois](https://citl.illinois.edu/node/686)). → Every ball has its letter.
- Not found: students talking about chemistry apps on Reddit.

## Cycle 25: small puzzles, and balancing equations

Read as search results and summaries, not full papers.

- **Pictures beside an equation get ignored.** 11 future chemistry teachers used an app with molecules next to the equation; an eye tracker showed that they balanced by the symbols alone, and the pictures didn't clearly help ([thesis, Charles University](https://dspace.cuni.cz/bitstream/handle/20.500.11956/185700/120455028.pdf?sequence=1), [Education Sciences 2024](https://mdpi.com/2227-7102/14/6/570)). A tiny group. → In our game a number *is* molecules: tap + and one more appears. The reaction only runs when no atom is left over.
- **Students apply learned steps without knowing why** ([2014](https://pubs.rsc.org/en/content/articlelanding/2014/rp/c3rp00114h)), and long exercises overload working memory ([2013](https://pubs.rsc.org/en/content/articlehtml/2013/rp/c3rp00029j)). → Feedback names one element at a time.
- **PhET** takes help away level by level: first pictures and counting, then neither ([teacher's guide](https://phet.colorado.edu/files/teachers-guide/balancing-chemical-equations-html-guide_en.pdf)). → Easy counts for you, medium shows only molecules, hard only the equation.
- **Fast games about balancing are fun but don't explain**, and their music gets on your nerves ([Common Sense Education on Bongo Balance](https://www.commonsense.org/education/reviews/bongo-balance)). → No clock.
- **People don't learn under pressure**: that is why the makers of Islands of Insight threw out their puzzle battles ([GameGene](https://gamegene.app/en/library/records/claims/db491886-0d06-476e-b834-c00ced151c7d)). Players liked hints that say *where to look*, not what to do ([GameGene](https://gamegene.app/en/library/records/claims/d33c3ecc-7471-4d97-810c-edcb5f65b7a0)). → First "look at H", the number only after that.
- **Baba Is You**: a new surprise in every level, and never only one door open ([surprise](https://gamegene.app/en/library/records/claims/4683a0dd-28d4-48b5-8928-475a5634266f), [doors](https://gamegene.app/en/library/records/claims/e1badfe9-53fa-46d4-8460-23455cdcb32a)). → Every reaction ends with a fact from real life, and the level can be changed at any time.
- **Puzzle design**: let people learn by doing, and make it hard enough to be worth solving ([itch.io](https://itch.io/blog/1015090/what-makes-a-great-puzzle-game.amp), [Game Developer](https://www.gamedeveloper.com/game-platforms/reflections-on-puzzle-design-in-puzzledorf)).
- Not found: what students dislike about balancing apps; most have too few reviews.

## Cycle 26: AI-written questions and notes

Read as search results and summaries, not full papers.

- **Wrong answers nobody would pick** are the most common flaw: in one set half of the questions had it ([2023](https://arxiv.org/pdf/2307.08161)). In a data science course about two thirds of AI questions missed the teachers' goals, yet practising with the good ones helped ([2025](https://arxiv.org/pdf/2507.05629)). → New rules in our AI instructions: wrong answers must be mistakes students really make.
- **AI puts the right answer in certain places more often** ([preprint](https://arxiv.org/pdf/2605.01846), [another](https://www.researchsquare.com/article/rs-11739168/v1); telling the model to balance it made one model mark wrong answers as right). A letter about medical questions says the same and advises mixing by computer ([NUS](https://medicine.nus.edu.sg/taps/wp-content/uploads/sites/10/2026/03/LE3898_Hidden-pitfalls-in-AI-generated-MCQs_A-call-for-caution.pdf)). → Our code mixes the answers, not the AI.
- **"The longest answer is right"** works on a well-known AI test set ([QuestionWell](https://questionwell.org/blog/item-writing-flaws-contaminated-one-of-the-most-widely-used-ai-datasets), a blog). → Code spots it, drops those questions first, and asks the AI once more if there are many.
- **Good wrong answers teach too**: people later remembered facts about the wrong options, but only when these were plausible ([Little & Bjork 2012](https://www.psychologicalscience.org/journals/psychological-science/0956797612443370/), [2014](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2017/01/LittleBjorkMC2014.pdf)). → "Why not the others?" under every question.
- **"Right" or "wrong" alone teaches little**; students need to know why the others are wrong ([2020](https://link.springer.com/doi/10.1007/S40037-020-00606-Z)). Whether that beats showing the right answer isn't settled in what I could read.
- **Three answers are enough** ([Rodriguez, discussed here](https://u.osu.edu/cvmofficeofteachingandlearning/2018/02/02/how-many-options-should-a-multiple-choice-question-have-maybe-just-3/)). → We keep 3–4.
- **Notes made fully by AI gave the worst test results, although students liked them best**; some help was best (30 people, [2025](https://arxiv.org/html/2509.03392v1)). At schools, students who made notes themselves remembered more than those who only used AI ([Microsoft Research](https://www.microsoft.com/en-us/research/?p=1143413)). → An idea for the next cycle: notes that ask before they tell.
- Not found: reviews by students about AI quizzes in Quizlet, Knowt or StudyFetch.

## Cycle 27: from reading to remembering

Read as search results and summaries, not full papers.

- **Read, say it from memory, read again** beat rereading and note-taking for remembering, at once and a week later. For harder questions it was as good as taking notes, in less time ([McDaniel and others 2009](https://profiles.wustl.edu/en/publications/the-read-recite-review-study-strategy-effective-and-portable-rese/)). It was tried with college students and mostly factual texts. → "From memory" in the notes.
- **For meanings of words, writing or saying the answer beats only thinking it**; for simple word pairs it makes almost no difference ([Tauber and others](https://profiles.wustl.edu/en/publications/does-covert-retrieval-benefit-learning-of-key-term-definitions/), [2025](https://link.springer.com/article/10.1007/s10648-025-10040-4)). → There is a place to write, but key words are enough and nobody is forced.
- **Students give themselves points for wrong answers.** In one study they accepted 73% of their wrong definitions without the right one beside them, and 44% with it. Checking idea by idea lowers it more ([Dunlosky, Rawson and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC2836879), [2017](https://boris.unibe.ch/108582/8/Van%20Loon%20%26%20Roebers%202017%20ACP.pdf)). → What you wrote stands above the notes, and you tick each point by itself. Nothing is ticked beforehand.
- **What is hard feels like bad learning**, so students go back to rereading ([Kirk-Johnson and others 2019](https://www.msrlab.pitt.edu/wp-content/uploads/2021/08/Kirk-Johnson-et-al-2019_Perceiving-effort-as-poor-learning.pdf)). They didn't notice that recalling helped them more ([Karpicke and Blunt 2011](https://www.bates.edu/research/files/2018/07/science.1199327.full_.pdf)). → Small parts, and a friendly word about gaps: "Now you know what to look at".
- **Hints**: mixed. They help when people would otherwise remember almost nothing ([2017](https://link.springer.com/10.3758/s13423-017-1366-9)), but don't beat seeing the answer ([2019](https://link.springer.com/doi/10.1186/s41235-019-0187-y)). → The first words of each point, only if you ask.
- **"Blurting"** is what students call this. It fails when the part is too big ([guide](https://www.wps.com/blog/blurting-method-study-technique/)), and nobody has tested it under that name ([Quizgecko](https://quizgecko.com/de/blog/blurting-method-study-technique)). → At most five points at once.
- **Other apps**: I found none that does this inside AI notes. A guide says NotebookLM has no place for active recall ([Scholarly](https://scholarly.so/blog/the-best-notebooklm-alternatives-for-students-2026), a competitor).
- Not found: what students on Reddit say about it.

## Cycle 28: showing what code does

Read as search results and summaries, not full papers.

- **What beginners can't see is the state**: which value sits in which name right now. Tools that show it help most when the student does something with it ([PLTutor, Nelson and others 2017](https://faculty.washington.edu/ajko/papers/Nelson2017PLTutor.pdf), [drawing while tracing](https://gvu.gatech.edu/sites/default/files/related_project_files/p164-cunningham.pdf), [tracing line by line, Xie and others 2018](https://faculty.washington.edu/ajko/papers/Xie2018TracingStrategies.pdf)). → The table of variables beside the program.
- **Predict first, then run** (PRIMM): 493 students aged 11–14 in 13 schools did better on the test afterwards than the comparison group ([Sentance and others 2019](https://informahealthcare.com/doi/epub/10.1080/08993408.2019.1608781)). → A question stops the program right before a line runs, and the program goes on after it.
- **Python Tutor** shows every variable after every step, forwards and backwards, without an account. Its author counts more than 1.5 million users ([paper](https://pg.ucsd.edu/publications/Online-Python-Tutor-web-based-program-visualization_SIGCSE-2013.pdf), [UCSD](https://today.ucsd.edu/story/a-uc-san-diego-tool-teaching-code-to-25-million-is-even-more-critical-in-age-of-ai)). I found no independent controlled studies of it.
- **Typical mistakes about loops**: skipping the start value or the update, or thinking the loop goes on after its condition is false ([Explain Trace 2023](https://doi.org/10.3390/COMPUTERS12100192)). → The example lesson moves `total = 0` into the loop. The end of a loop is shown as its own step ("done").
- **AI models get loops wrong**: they miss or invent changes of variables ([1](https://arxiv.org/html/2503.05703v1), [2](https://arxiv.org/html/2510.15079v1), [3](https://arxiv.org/html/2501.16456v3)). → The app runs the program itself, and compares what the script says with the result.
- **Videos about code** work better when the eye is led to the line being talked about ([2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7540081)) and parts have colours ([2021](https://doaj.org/article/caecfd07f17846f0b95fe8f2adc7fb3a)). → One lit line, one yellow value: the one that just changed.
- For later: students draw a force in the direction of motion ([UGR](https://www.ugr.es/~reidocrea/15-62.html)) and think current is used up on its way ([Victoria](https://www.education.vic.gov.au/school/teachers/teachingresources/discipline/science/continuum/Pages/electriccircuit.aspx)). Both would make good new pictures for video lessons.
- Not found: what students on Reddit say about it.

## Cycle 29: running your own code slowly

Read as search results and summaries, not full papers.

- **Following a program line by line with a memory table** is a strategy that takes 5–10 minutes to teach ([Xie and others 2018](https://faculty.washington.edu/ajko/papers/Xie2018TracingStrategies.pdf)). Only watching videos or finished traces made people too sure of themselves, in an experiment with 250 people ([NSF](https://par.nsf.gov/servlets/purl/10107748); I'm not sure which paper this file is). → A guess before a step, and it can be turned off.
- **Clearer error messages: mixed results.** One Java study found fewer errors ([Becker 2016](https://core.ac.uk/download/212852136.pdf)), others no clear benefit. Short, plain sentences are easier to read ([Denny and others 2021](https://researchrepository.ucd.ie/entities/publication/d4b1c9ce-e7ff-48e7-b9b9-f0ebe0c15e8e)). → One or two plain sentences, the line, and Python's own words below.
- **Phones hide the signs code needs**; a key row for them meant fewer mistakes ([2017](https://arxiv.org/pdf/1708.05805), [Cape Town 2016](https://people.cs.uct.ac.za/~edwin/MyBib/2016-ITiCSE.pdf)). → A row with `:`, `()`, `==` and "move the line in".
- **Thonny**, a program for beginners, shows steps, variables and an own table for every function call ([thonny.org](https://thonny.org/), [Real Python](https://realpython.com/python-thonny/)). → The same view, in the browser and on a phone.
- **Coding apps**: people like the friendly start and complain about paywalls, hearts and repetition ([Mimo](https://www.trustpilot.com/review/mimo.org), [SoloLearn](https://ca.trustpilot.com/review/www.sololearn.com)). → No lives, no limit, no lesson plan: your own homework.
- **Students trust AI code too much** and think they understand it ([2025](https://arxiv.org/pdf/2501.10091), [2025](https://arxiv.org/html/2504.19037v1), [2025](https://arxiv.org/html/2510.04986v1)). → "Run it slowly" under Python in the tutor's answers.
- **What beginners mix up**: `print` and `return`, two names for one list ([MIT](https://www.ocw.mit.edu/courses/6-189-a-gentle-introduction-to-programming-using-python-january-iap-2011/d2cb9be926efdf0a4df78433255a876c_MIT6_189IAP11_mistakes.pdf), [Batchelder](https://nedbatchelder.com/text/names1.html)). → Two of the ready-made programs.
- For later: putting mixed-up lines in order teaches as much as writing them, in less time ([Michigan 2022](https://web.eecs.umich.edu/~xwanghci/papers/ICER22.pdf), [Berkeley 2020](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2020/EECS-2020-88.pdf)). That would make a good game.

## Cycle 30: listening on the way

Read as search results and summaries, not full papers.

- **Moving while listening is fine, doing two things isn't.** Learning from a podcast was as good in a driving simulator as sitting ([PLoS One 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12416652), a small study), and on a treadmill ([61 trainee doctors, 2022](https://pubmed.ncbi.nlm.nih.gov/36514626/)). Students who did other tasks while listening did clearly worse in the exam ([2025](https://scholarworks.iu.edu/dspace/items/17edc5cb-cc04-4c90-a4c7-f54a03e283b0)), and minds wandered most when listening ([2013](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3842750/)). → A player that asks for nothing but three big buttons.
- **Spoken words are gone at once.** Short parts and pauses help ([Cambridge handbook](https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning/A9E77D0172F905AC957689D1771E2888), [review 2024](https://link.springer.com/article/10.1007/s10648-024-09917-7)); pausing yourself was no better than pauses that were built in ([Korean study](https://koreascience.kr/article/JAKO201612460477292.page)). → "Say that again", and marking instead of stopping.
- **Snipd**: loved because a tap on the headphones keeps a moment for later ([App Store](https://apps.apple.com/us/app/id1557206126), [Wonder Tools](https://wondertools.substack.com/p/why-i-use-snipd-for-podcasts)); criticised for a busy screen and paid AI ([Product Hunt](https://www.producthunt.com/products/snipd/reviews)). → Headphone buttons mark and repeat while the big player is open.
- **Lecture recordings** have "confusion flags" and bookmarks ([Melbourne](https://lms.unimelb.edu.au/support/guides/lecture-capture/lecture-capture-confusion-flags), [Loughborough](https://lboro.ac.uk/internal/review/student-guidance/bookmarksandnotes)). I found no proof that marking alone helps. → The point is coming back: a list to hear again, have explained and tick off.
- **Spotify's car view** was missed when it went away, and the next one was criticised for small buttons ([TechRadar](https://techradar.com/news/spotify-is-retiring-the-car-view-mode-that-made-listening-while-driving-easier), [forum](https://community.spotify.com/t5/Android/Negative-Feedback-on-new-Car-Mode-layout/td-p/5252168)). → Buttons as wide as the thumb is careless.
- **Headphone buttons on the web**: the Media Session API works in Safari from version 15 ([web.dev](https://web.dev/articles/media-session), [caniuse](https://caniuse.com/mdn-api_mediasession)).
- Not found: what students on Reddit say about NotebookLM's player, and where students listen.

## Cycle 31: learning words

Read as search results and summaries, not full papers.

- **Writing beats picking.** 282 learners of French on tablets: writing or typing was better than multiple choice for spelling and accents; between typing and handwriting there was no clear difference ([Comunicar 2017](https://revistacomunicar.com/pdf/50/c5005en.pdf)). To be able to say a word yourself, recalling it beats recognising it ([IRAL 2015](https://www.degruyterbrill.com/document/doi/10.1515/iral-2015-0022/html?lang=en)). → A word is done when it was written right.
- **Which side first: mixed.** Weaker learners seem to profit more from foreign to own, stronger ones the other way ([Cambridge](https://www.cambridge.org/core/product/159EE50F4B8835207764FB1B11077F29)). → First pick the meaning, then write the word.
- **How many at a time matters little** when the spacing is equal ([Nakata and Webb 2016](https://resolve-he.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-studying-vocabulary-in-smaller-sets-increase-learning/E17B75ABAE1300734AF014C363D59FBC)). → Seven, because that feels doable.
- **Once right today, then again on other days.** More repetitions on the same day give less and less ([2022](https://journals.sagepub.com/doi/full/10.1177/09637214221100484), [guide](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf)). → The words go into Review, and practising twice a day doesn't push them further away.
- **Typos.** Learners hate being marked wrong for a slip ([WaniKani](https://community.wanikani.com/t/wrong-answers-due-to-typos/55872)), and others hate wrong answers that are accepted ([WaniKani](https://community.wanikani.com/t/incorrect-answers-being-accepted/33453), [Lingvist](https://lingvist.com/help/how-do-you-count-mistakes)). → Neither: "Almost. Look at the accents", and a second try.
- **Quizlet's Learn mode went behind a paywall in 2022**, and school papers wrote about it ([Spartan Shield](https://spartanshield.org/33765/opinion/new-year-new-frustrations-quizlet-switches-to-payment-based-plans/), [BM Gator](https://bmgator.org/33901/news/changes-to-quizlet-cause-frustration-among-students/)). What is free today differs between sources. → Free here, and a list can be brought along.
- **Spelling**: look, cover, write and compare at once beat copying alone ([Kansas thesis](https://kuscholarworks.ku.edu/bitstream/1808/16853/1/Mann_ku_0099D_13509_DATA_1.pdf)); in another study the covering itself added little ([1995](https://pmc.ncbi.nlm.nih.gov/articles/PMC1279807)).
- **Files**: Anki exports text with tabs and `#separator:` lines ([manual](https://docs.ankiweb.net/importing/text-files.html)), Quizlet plain text with a few separators ([add-on page](https://addons.mozilla.org/firefox/addon/quizlet-export@lakesideapps/)). → Both can be pasted.
- Not found: how Quizlet, Memrise and Duolingo treat missing accents.

## Cycle 32: electric circuits

Read as search results and summaries, not full papers.

- **What students believe.** Current gets used up, and a battery always gives the same current, also after lessons about it ([DIRECT test, Engelhardt and Beichner 2004](https://perg.phys.ksu.edu/papers/2004/englehardt-beichner-ajp-1-04.pdf)). What resistance does for the whole circuit is overlooked ([McDermott and Shaffer 1992](https://www.compadre.org/portal/items/detail.cfm?ID=2722), [newer paper](https://par.nsf.gov/servlets/purl/10659152)). → The guesses ask about exactly this, and the battery's current is shown too.
- **Say first, then see.** Interactive lecture demonstrations let students predict before the circuit is switched on ([Sokoloff](https://pages.uoregon.edu/sokoloff/HomeIntroDCCircILD.html), [SERC](https://serc.carleton.edu/16031)). → Guess, then watch it change.
- **A simulation can be as good as real parts**, also for building real circuits later ([Finkelstein 2005](https://doaj.org/article/54569442003e4eee869193dac9343570), [PhET at SERC](https://serc.carleton.edu/sp/library/phet/examples/example2.html)). Showing electrons made no difference for learning. → The dots show current, not electrons.
- **Voltage as a difference in pressure** helps ([Frankfurt curriculum](https://www.uni-frankfurt.de/95798554/Newly_developed_curriculum_improves_students__understanding_of_electric_circuits_in_schools)), and so does showing it as height ([3D models](https://arxiv.org/pdf/1805.02522)). Not used yet: colour for high and low voltage on the wires.
- **One colour for voltage, another for current** gave better results and less effort ([Reisslein, summary](https://babel.isa.uma.es/kipr/?p=118)). → Yellow for current, blue for voltage, everywhere.
- **Wrong ideas in videos**: naming and answering them helps ([Muller](https://openjournals.library.sydney.edu.au/IISME/article/view/6345)); a video that presents one as true makes students feel they understood ([Kulgemeyer and Wittwer 2022](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8932681/)). → The lesson says "it is tempting to think" and shows at once why not.
- For later, forces: "it moves, so a force pushes it" is the classic mistake ([test studies](https://arxiv.org/pdf/1905.06176)), and drawings of forces go wrong more often with more forces ([study](https://www.ugr.es/%7Ereidocrea/15-62.pdf), [ASEE](https://peer.asee.org/how-do-students-explain-their-errors-in-free-body-diagrams.pdf)).

## Cycle 33: finding the right tool

Read as search results and summaries, not full papers.

- **More features sell, fewer are used.** 66% chose the player with the most features; after using it, 56% preferred a simpler one ([Smith School](https://www.rhsmith.umd.edu/node/1681), [summary of the study](https://acawiki.org/Feature_Fatigue:_When_Product_Capabilities_Become_Too_Much_of_a_Good_Thing)). → No new tool this time. Make the ones we have easier to find.
- **Every extra feature makes the others harder to find**, and a hidden one needs a visible way in ([progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), [stagnating expertise](https://www.nngroup.com/articles/stagnating-expertise/), [Nielsen](https://jakobnielsenphd.substack.com/p/progressive-disclosure)). → Show a tool at the moment it fits: under the topic it teaches.
- **A smaller screen is easier to learn, but people then know less about what else there is** ([Findlater and McGrenere 2007](https://link.springer.com/doi/10.1007/978-3-540-74796-3_59)). → The menus stay as they are; search shows six things that are easy to miss.
- **Don't move things.** People remember places ([thesis on launchers](https://unbscholar.dspace.lib.unb.ca/server/api/core/bitstreams/ac290263-7d8d-4527-89c1-5d39cff677c8/content)). Duolingo's new path helped beginners and angered others because they lost choice and their place ([interview](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655), [blog](https://blog.duolingo.com/new-duolingo-home-screen-design), [petition](https://www.change.org/p/reverse-duolingo-s-path-update)). → Nothing on Home or in the tab bar moved.
- **Only findable by search is not enough.** Khan Academy moved subjects out of its menu, and people asked where they went ([forum](https://support.khanacademy.org/hc/tr/community/posts/360071515051/comments/360012166931), [help page](https://support.khanacademy.org/hc/en-us/articles/360045835432-How-can-I-find-courses-that-aren-t-listed-in-the-Explore-menu)). Many people browse before they search ([Smashing Magazine](https://coding.smashingmagazine.com/2019/01/design-search-mobile-app/), [UX Magazine](https://uxmag.com/articles/designing-search-for-mobile-apps), [Google](https://business.google.com/ca-en/think/marketing-strategies/chapter-2-in-app-search/)). → Search and links, not search alone.
- **Quizlet reviews** complain about clutter and hard navigation ([Trustpilot](https://ca.trustpilot.com/review/www.quizlet.com?page=4), [Capterra](https://www.capterra.com/p/202775/Quizlet/reviews/?page=6)).
- Not found: how many people use search inside an app to find a feature.

## Cycle 34: old devices and browsers

Read as search results and summaries, not full papers.

- **What our building blocks need.** Tailwind 4 is made for Safari 16.4, Chrome 111 and Firefox 128 ([compatibility](https://tailwindcss.com/docs/compatibility)). Version 4.1 added stand-ins for older browsers for colours and shadows ([4.1](https://tailwindcss.com/blog/tailwindcss-v4-1)), and others got it to run further back ([discussion](https://github.com/tailwindlabs/tailwindcss/discussions/18270), [masks before Chrome 120](https://github.com/tailwindlabs/tailwindcss/discussions/19164)). → We go back to Safari 15.4 and Chrome 99. Before that, cascade layers are missing and nothing has a design.
- **A shop system made the same cut**: Lightning CSS from iOS 15.4 on, more tools for older ones ([Hyvä](https://docs.hyva.io/hyva-themes/faqs/supported-browsers.html)).
- **School laptops run out.** Oakland expects 40,000 Chromebooks to stop getting updates within five years ([EdSource](https://edsource.org/updates/page/chromebook-software-expirations-leaving-schools-without-laptops)). Newer ones get ten years ([Google](https://blog.google/products-and-platforms/products/education/automatic-update-extension-chromebook/)), and an expired one keeps its last browser ([help page](https://support.google.com/chromebook/answer/7052113)).
- **Old iPads are still in schools**: administrators and owners write about iPadOS 15.8.4 ([Jamf](https://community.jamf.com/t5/jamf-school/failed-to-retrieve-configuration-on-ipados-v15-8-4/td-p/358152), [Apple forum](https://discussions.apple.com/thread/256076431)).
- **Numbers**: in November 2026, iOS 26.6 had 26%, 27.2 had 21% and 18.7 had 10% ([StatCounter](https://gs.statcounter.com/ios-version-market-share/mobile-tablet/worldwide/)). The PDF fault began below 17.4.
- **Safari may delete what a website stored after 7 days without a visit** ([WebKit](https://webkit.org/?p=14403), [report](https://bugs.webkit.org/show_bug.cgi?id=237350)). → With an account everything is on the server. Only demo mode, and answers that were never sent, can get lost.
- Not found: how many students use such devices.

## Cycle 35: safety

Read as search results and summaries, not full papers.

- **Student data gets stolen, and often through something simple.** At PowerSchool the way in was a support account without a second sign-in step ([TechCrunch](https://techcrunch.com/2025/01/08/edtech-giant-powerschool-says-hackers-accessed-personal-data-of-students-and-teachers/), [Texas lawsuit](https://www.bleepingcomputer.com/news/security/texas-sues-powerschool-after-massive-data-breach-hit-62-million-students/?es_id=fa268c184d)). Illuminate kept data unprotected and ignored warnings ([The Register](https://www.theregister.com/2025/12/02/ftc_illuminate/), [K-12 Dive](https://www.k12dive.com/news/illuminate-education-reaches-settlement-with-ftc-over-2021-data-breach/806814/)). → Two-step sign-in for the owner's accounts stands in FOR-SHY.
- **Supabase apps leak when a table has no rules.** One person's sample: 146 of 777 public projects had a table anyone could read ([sample](https://levelup.gitconnected.com/how-often-public-supabase-repos-leave-a-table-readable-by-the-anon-key-b9ae507a8d89)); functions that run as the owner are open to everyone by default ([report](https://dev.to/michelfaure/3-supabase-security-incidents-one-shared-root-cause-security-definer-inherits-execute-to-public-coa)), and the dashboard has a check for both ([advisors](https://supabase.com/docs/guides/observability/advisors.md)). → Checked here: every table has rules, every such function is closed.
- **A server that opens links for people can be sent inwards** ([MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/SSRF)). Checking the address first isn't enough; it must be checked when connecting ([AI SDK](https://ai-sdk.dev/docs/advanced/secure-url-fetching)). On Vercel there's less to find there ([Vercel community](https://community.vercel.com/t/introducing-dssrf-deterministic-ssrf-protection-for-vercel-serverless-edge-functions/29838)).
- **Hidden orders in documents.** White text in size one can tell an AI to send data away ([Schneier](https://www.schneier.com/blog/archives/2025/08/we-are-still-unable-to-secure-llms-from-malicious-inputs.html), [Trend Micro](https://trendmicro.com/vinfo/us/security/news/threat-landscape/unveiling-ai-agent-vulnerabilities-part-iii-data-exfiltration), [paper](https://arxiv.org/pdf/2508.19287v1)), mostly through links and pictures in the answer ([Willison](https://simonwillison.net/tags/markdown-exfiltration)). → Our AI has no tools and its answers draw no links or pictures. Such a text can still make the AI say something silly.
- **A policy with fingerprints of our own scripts fits an app like this one** ([web.dev](https://web.dev/articles/strict-csp), [Auth0](https://auth0.com/blog/deploying-csp-in-spa/)). As a tag in the page it can't only report, so a mistake in it breaks things. → Every browser test now fails if the policy refuses something the app needs.
- Not found: reports about study apps like this one being attacked.

## Cycle 36: forces

Read as search results and summaries, not full papers.

- **"What moves must be pushed" survives teaching.** It is one of the most stubborn wrong ideas in physics ([Hake's collection of courses](https://arxiv.org/pdf/physics/0106087), [study of the usual wrong answers](https://arxiv.org/pdf/1905.06176), [another test](https://arxiv.org/pdf/2001.00967), [wrong ideas that stay even with active teaching](https://arxiv.org/pdf/physics/0506208)). Many also think that a constant force gives a constant speed ([review of school standards](https://arxiv.org/pdf/1603.06024)). → One lesson won't do. So a game asks about it in nineteen everyday situations, and says after each what most people get wrong there.
- **Teachers guess badly which wrong idea a student has** ([study](https://arxiv.org/pdf/1307.7177)). → Ask before explaining, and answer the wrong idea and not only the question.
- **Go from a case everyone believes to the one they don't** ([UMass](https://www.srri.umass.edu/sites/srri/files/NARST08StepClemAnchors/index.pdf), [Illinois](https://experts.illinois.edu/en/publications/facilitating-conceptual-change-using-analogies-and-explanatory-mo/), [lesson plan](https://www.stem.org.uk/system/files/elibrary-resources/2024/12/LP_KS3_Balanced_Forces_Final.docx)). → The lesson starts with a space probe without an engine and ends with a parachute.
- **Pictures of forces go wrong more often the more forces there are** ([study](https://www.ugr.es/%7Ereidocrea/15-62.pdf)); drawing them to scale and next to the movement is what the good simulations do ([PhET guide](https://clixplatform.tiss.edu/phet/files/teachers-guide/forces-and-motion-basics-html-guide_en.pdf), [example](https://dmccreary.github.io/intro-to-physics-course/sims/free-body-diagram)). → At most five forces, always to scale, and the sum is worked out by the program.
- A big Finnish study with 335 students used diagrams of who acts on whom ([paper](https://jyx.jyu.fi/bitstreams/55b4bab0-16bd-45eb-9235-d6e3d137380b/download)). I didn't see its result.
- The facts about Voyager 1 in the lesson (launched 1977, about 17 km a second, no engine driving it since) are from general knowledge, not from a source I opened.
- Not found: students writing about this themselves.

## Cycle 37: reading and listening

Read as search results and summaries; most papers themselves I couldn't open here.

- **Fonts for dyslexia help through their spacing, not their shapes** ([2016](https://pubmed.ncbi.nlm.nih.gov/27194598/), [2018](https://pubmed.ncbi.nlm.nih.gov/30094714/)). There is a [meta-analysis from 2026 with 15 studies](https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf); I didn't get to see its verdict. The same was said of an [Arabic font](https://ijaes2011.net/index.php/IJAES/article/download/827/726/7275).
- **Extra space helps**: 13% faster with dyslexia, 5% without ([Anglia Ruskin](https://www.aru.ac.uk/news/extra-spacing-can-boost-childrens-reading-speed)). But wider letters without wider gaps between words slow reading down ([2020](https://link.springer.com/10.1007/s11881-020-00194-x)). → Letters, words and lines grow together.
- **Hebrew**: more space helped second graders understand, and third graders rather not; best is what each child chooses ([2025](https://www.mdpi.com/2227-7102/15/10/1306)). → A setting, off by default.
- **"Bionic" bold half-words don't work** ([VU](https://pubmed.ncbi.nlm.nih.gov/38723450/), [2,074 readers at Readwise](https://blog.readwise.io/bionic-reading-results/)). → Not built.
- **Reading aloud** helped children with reading difficulties understand more; highlighting the words made no clear difference ([2023](https://pubmed.ncbi.nlm.nih.gov/37119436/), [2017, more careful](https://pmc.ncbi.nlm.nih.gov/articles/PMC5494021)). Minds wander less ([2021](https://iris.unisr.it//retrieve/handle/20.500.11768/121195/271315/Computer%20Assisted%20Learning%20-%202021.pdf)). For everybody together the gain is small ([30 studies](https://files.eric.ed.gov/fulltext/EJ1403866.pdf)). → We light the whole part, to find the place again, and promise nothing.
- **What students say**: they love Speechify for long texts and as second-language readers, and hate its price and surprise charges ([reviews](https://speechify.com/reviews/t/student/), [Trustpilot](https://ie.trustpilot.com/review/speechify.com)). → Free, with the device's voice.
- **With ADHD**: one part at a time, and something that marks the line ([DEV](https://dev.to/stanlymt/reading-tools-that-actually-help-with-adhd-1c53), [ADDA](https://add.org/reading-comprehension-college-student-adhd/)). → The rest steps back while one part is lit.

## Cycle 38: how a voice says it

Read as search results; the pages of ElevenLabs are blocked here.

- **The voice we already use follows directions**: "[laughing]" or "[curious]" in front of a line changes how it's said ([OpenRouter](https://openrouter.ai/blog/announcements/elevenlabs-on-openrouter/), [model page](https://openrouter.ai/fr/elevenlabs/eleven-v4-turbo)). Put it right before the words, one at a time ([guide](https://morphic.com/resources/how-to/eleven-v4-guide)). A model that doesn't know them may read them out loud ([The Rundown](https://app.therundown.ai/guides/elevenlabs-audio-tags-guide)). They count as characters. → Only sent to models that follow them, on about one line in four.
- **People in a conversation sound different from one person talking**: more melody, faster, more laughter ([podcast study](https://escholarship.org/uc/item/3j92n17z)). Among friends a silence is often filled with real laughter ([gaps](https://pmc.ncbi.nlm.nih.gov/articles/PMC9985966)).
- **An enthusiastic voice** helped in a few studies, often together with other things ([review of studies](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2024.1339815/epub), [positive teachers in videos, 37 studies](https://link.springer.com/10.1007/s10648-024-09859-0)). I found nothing that compares a lively and a flat computer voice directly.
- **Faces on drawings** help a little with remembering and understanding ([33 samples](https://artemis.ms.mff.cuni.cz/main/papers/emodesign_manuscript_1rev_180928_FINAL_norev.pdf), more for children; [2024](https://link.springer.com/article/10.1186/s40561-024-00332-7)). Not every study agrees. → Two simple faces, nothing else moves.
- **Two voices or one?** 245 Japanese students understood more from a conversation than from one voice, but order and content differed, and it isn't peer reviewed ([summary](https://screenwiseapp.com/guides/ai-dialogue-lessons-boost-student-learning)). 180 students liked AI podcasts more than the textbook; they learned more only in some subjects ([PAIGE](https://arxiv.org/html/2409.04645v2)).
- **Banter annoys** when it says nothing ([heise](https://heise.de/-9971881)). → A laugh only where something funny was said.
- No Reddit thread or review from 2026 found about it.

## Cycle 39: stuck, and wrong answers

Read as search results.

- **Students don't go to a tutor that lives somewhere else.** Two years with Khan Academy's AI tutor in 18 American schools: 96% tried it, the median student wrote to it on a third of the days, and in 17% of the sessions with a mistake. Learning gains were about the same as Khan Academy without AI. Many wanted the answer, got questions back and stopped ([paper, not peer reviewed](https://www.nber.org/papers/w35620), [Chalkbeat](https://www.chalkbeat.org/2026/08/25/ai-tutoring-students-khanmigo-khan-academy-engagement-study/), [KQED](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either), [summary](https://scale.stanford.edu/ai/repository/one-click-away-ai-tutoring-khanmigo-two-year-school-experiment)). They have put it into the exercises since; no results yet. → "I'm stuck" stands at the question, and giving up is allowed: guess, and the explanation comes.
- **Practise until each one is right, then come back another day** ([review 2022](https://journals.sagepub.com/doi/full/10.1177/09637214221100484), [guide for teachers](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf)). Getting it right more often on the same day helped a week later, but no longer after three sessions; most of these studies have no group that just reread. → One right answer is enough today, and the weak spots bring it back.
- **Quizlet** first repeated the wrong ones until all were right, then moved to its own planning; "Learn" costs money after a few rounds ([help](https://help.quizlet.com/hc/articles/360030986971), [reviews](https://www.g2.com/products/Quizlet/reviews)). A reviewer dislikes that after "I don't know" it just moves on ([App Store](https://apps.apple.com/ae/app/quizlet/id546473125)).
- **Explaining to yourself** helps clearly: 64 reports, effect 0.55 ([meta-analysis](https://www.bps.org.uk/research-digest/self-explanation-powerful-learning-technique-according-meta-analysis-64-studies)). For "teach the AI" I found no summary of studies ([a review leaves them out on purpose](https://link.springer.com/doi/10.1007/s10648-021-09643-4)). Idea for later.
- **An "I don't know" answer** cuts guessing but is unfair to careful students in tests ([progress tests](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4639571/)); no study found on learning. → No such answer; there's help instead.

## Cycle 40: history games

Read as search results.

- **Wikitrivia** was loved because it starts easy and gets harder by itself as the gaps close, and one more round costs nothing. Complaints: random events nobody can know, wrong dates taken from a database, hard to use on a phone ([Input](https://www.inverse.com/input/culture/this-wikipedia-trivia-game-is-the-best-thing-since-wordle), [Vice](https://vice.com/en/article/i-cant-stop-playing-this-wikipedia-history-game), [NME](https://www.nme.com/news/wikitrivia-is-a-browser-game-where-you-have-to-organise-world-history-3143760), [App Store](https://apps.apple.com/us/app/-/id1610932678)). → A short list chosen by hand, no doubtful pairs, tap instead of drag.
- **Timeline, the card game**, is explained in a minute and teaches without feeling like it. It's one-dimensional and those who know history always win ([Cards Realm](https://board.cardsrealm.com/en-au/articles/timeline-review-journey-through-the-history-of-the-world), [Board Game Family](https://www.theboardgamefamily.com/2012/10/timeline-card-game-review/), [Tabletop Gaming](https://www.tabletopgaming.co.uk/Features/timelines-british-history-review), [GeekDad](https://geekdad.com/2016/07/timeline-and-cardline-games/)). → Three levels, nobody to beat, and a fact after each card.
- **Pupils find time hard**: they know events but not their order or how long ago they were ([Open University](https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=155614&section=4), [Butler 2017](https://eprints.glos.ac.uk/7775/1/7775%20Butler%20%282017%29%20Chronological%20Understanding.pdf)). I found no controlled study showing that timelines help. → The line at the end says how many years lie between two events.
- **Design records**: GameGene has nothing about sorting by time as a game, only that Civilization's tech tree came from a history timeline book ([record](https://gamegene.app/en/library/records/claims/845f0534-581f-4b75-b9af-2877d7492917)).

## Cycle 41: heredity, and tapping at random

Read as search results, not whole pages.

- **What students get wrong about heredity**: that dominant means stronger, better or more common, and that a square says how many children there will be instead of how likely each one is. Small families often differ from the ratio ([Penn lesson plan](https://www.sas.upenn.edu/~jbryson/PunSqrLesPlan.htm), [Serendip teacher notes](https://mail.serendipstudio.org/sci_edu/waldron/pdf/GeneticsTeachPrep.pdf), [Carolina](https://knowledge.carolina.com/?p=7147), [UCL](https://discovery.ucl.ac.uk/10184518/1/Moodelly%20et%20al%202023%20SSR%20Unpacking%20procedural%20and%20conceptual%20difficulties%20in%20solving%20problems%20in%20genetic%20crosses.pdf), [MSU](https://d.lib.msu.edu/etd/38730/OBJ/download), [OpenStax](https://openstax.org/books/biology-ap-courses/pages/12-1-mendels-experiments-and-the-laws-of-probability)). → The lesson shows three pods from the same parents, two of them unlike the square. I found no study that tests videos of such squares.
- **Mendel's numbers**: 7324 seeds, 5474 round and 1850 wrinkled, 2.96 to 1 ([Hamburg](https://www-archiv.fdm.uni-hamburg.de/b-online/e08/08a.htm), [Iowa State](https://www.agron.iastate.edu/madan/files/2023/10/Mendels-Seminal-Paper-in-Plant-Hybridization.pdf), [Pitt Press](https://upittpress.org/wp-content/uploads/2019/07/9780822959861exr.pdf)). Second-hand, not the paper of 1866 itself.
- **Tapping at random**: gremlins.js clicks and types by itself, but nobody publishes how many faults it finds ([npm](https://www.npmjs.com/package/gremlins.js), [CSS-Tricks](https://css-tricks.com/?p=247802)). Criteo found odd behaviour with random steps ([Criteo](https://medium.com/criteo-labs/detecting-the-unexpected-in-web-ui-fuzzing-1f3822c8a3a5)); newer tools check rules after every step ([Bombadil](https://antithesishq.github.io/bombadil/1-introduction.html)). → `monkey.ts` checks after each step: no error, no empty page, no sideways scrolling, no "NaN" or "undefined".
- **What makes students angry**: lost progress and vanished cards after an update ([Unstar, flashcard apps](https://unstar.app/blog/quizlet-anki-brainscape-knowt-studysmarter-flashcard-study-apps-ranked-2026), [Unstar, education apps](https://unstar.app/blog/education-learning-app-reviews-what-students-teachers-complain-about-2026), [StudyFetch](https://uk.trustpilot.com/review/studyfetch.com)). → Idea for a later cycle: open the app with data saved by every older version.

## Cycle 42: updates that lose nothing

Read as search results, not whole pages.

- **It happens to big apps**: MyFitnessPal's update of April 2026 is said to have lost people's history through a database change ([MWM](https://mwm.ai/articles/app-updates/myfitnesspal-calorie-counter-v26-15-0-causes-data-loss-and-entry-bugs-april-2026)); a report about Quizlet's update of May 2026 also lists a data loss bug ([MWM](https://mwm.ai/articles/quizlet-v10-36-moves-core-study-features-behind-paywall-triggering-ratings-drop-in-may-2026)). An Anki user lost two hours of study without any update ([Anki forum](https://forums.ankiweb.net/t/lost-study-progress-in-ios-not-a-syncing-issue/14186)).
- **How to test it**: keep saved data of the old version and open it in the new one, instead of only testing new students; check that it still means the same, not only that it opens; people skip versions ([DEV](https://dev.to/crisiscoresystems/testing-indexeddb-schema-migrations-in-offline-first-pwas-26m8), [DZone](https://dzone.com/articles/versioning-persisted-browser-state), [QA Skills](https://qaskills.sh/blog/localstorage-schema-migration-testing)). One project takes that data from its live site ([SkillsMP](https://skillsmp.com/creators/jimhigson/head-over-heels-online/claude-skills-add-migration-test)). → I took it from the live version's own tests, so no real student's data was touched.
- **Going back is the other half**: an old version may have to read what a newer one wrote ([Juntao Qiu](https://juntao.substack.com/p/the-hidden-compatibility-problem)). → Known for new video lessons; in FOR-SHY.md, part 4.

## Cycle 43: podcasts that fit the listener

Read as search results, not whole pages (the pages themselves are blocked here).

- **What people like about NotebookLM**: how much can be chosen ([G2](https://www.g2.com/products/google-notebooklm/reviews)), captions ([UWM](https://uwm.edu/cetl/notebooklms-audio-overview-feature-a-powerful-learning-tool/)), breaking in with a question ([TESOL](https://my.tesol.org/news/11471524)). What annoys: nearly 20 minutes of waiting ([CNET on AOL](https://www.aol.com/articles/notebooklm-ai-tools-help-study-100002491.html)), voices that swap by accident ([New School](https://services.newschool.edu/TDClient/32/Portal/KB/ArticleDet?ID=1370)). We have choices, captions and questions already.
- **Do AI podcasts teach?** 180 students liked them more than a textbook, and personalised ones helped in some subjects only ([PAIGE, preprint](https://arxiv.org/html/2409.04645v2)). Two others found no difference in understanding at once ([UC Riverside](https://escholarship.org/uc/item/31p5p8t4), [28 residents, preprint](https://preprints.jmir.org/preprint/90462/submitted)). → A podcast is a way in, not a replacement for practice: the questions and the cards after it matter.
- **Examples from a student's interests**: in algebra it depends on depth. A swapped word helps little; an example that works with the quantities a fan really knows helps more, and lifts the mood for everybody ([Walkington & Bernacki 2018](https://link.springer.com/10.1007/s40593-018-0168-1)). It raised interest ([UNLV](https://oasis.library.unlv.edu/edpsych_fac_articles/190)), but effects on results are small and mixed. For a student who already likes the subject it hardly matters ([Education Week](https://www.edweek.org/ew/articles/2012/09/26/05personalize_ep.h32.html)). → One example, only where the idea really happens there; leaving it out is allowed.
- **Khanmigo** reads interests out of the chats; they can be edited or switched off ([Khan Academy](https://blog.khanacademy.org/new-khanmigo-interests)). → We don't guess: the student says it, and it stays on the device.

## Cycle 44: small repairs

Read as search results, not whole pages.

- **Linear** spends every Wednesday on small faults: more than 1,000 fixed, most within half an hour ([Linear](https://linear.app/now/quality-wednesdays)). Ubuntu called them "paper cuts" in 2009: small, easy to fix, and in everybody's way ([Wikipedia](https://en.wikipedia.com/wiki/Paper_cut_bug)).
- **A switch that jumps back without a word** confuses; always say why ([DEV](https://dev.to/shubhradev/my-nextjs-16-optimistic-ui-looked-perfect-then-someone-clicked-it-five-times-fast-b2c), [guide to optimistic UI](https://camoa.github.io/dev-guides/js/interaction-craft/optimistic-ui)).
- **Duolingo's reviewers** complain about crashes and reports nobody answers ([Trustpilot](https://www.trustpilot.com/review/duolingo.com?page=8)).
- I found no numbers that link small repairs to students staying.

## Cycle 45: from watching to doing

Read as search results, not whole pages.

- **The doer effect**: in an online course, doing exercises went with more than six times as much learning as watching videos. Those who also did activities scored 66% at the end, the others 57% ([Koedinger 2015](https://www.doi.org/10.1145/2724660.2724681), [CMU](https://www.cmu.edu//news//stories/archives/2015/september/moocs-vs-oli.html)). It shows a link, not a cause. A later study found no effect on results, but students kept going longer ([NSF PAR](https://par.nsf.gov/biblio/10632298)).
- **Simulations**: the order matters, and trying first may deepen understanding ([NSF PAR](https://par.nsf.gov/servlets/purl/10229053)). One about circuits taught little where it wasn't tied to the lesson. → The lesson's own circuit opens, not an empty bench.
- **Brilliant** sells learning by doing; Khan Academy's video-first way is called passive by some ([Nibble](https://nibble-app.com/blog/brilliant-vs-khan-academy), an advertiser's blog).

## Cycle 46: planning an essay

Read as search results, not whole pages.

- **Planning helps, but students must be shown how**: outlining made argumentative texts of 34 tenth-graders better and easier to write, yet students hardly plan by themselves ([ERIC](https://eric.ed.gov/?id=EJ943591)). Teaching writing strategies has a large effect, 0.82; planning exercises alone a small one ([Graham & Perin, in this paper](https://discovery.dundee.ac.uk/ws/files/57927460/Writing_primary_article.pdf)).
- **An outline can hurt** some students who watch themselves closely ([APA](https://www.apa.org/monitor/julaug06/outline)). → Writing can start at any time, also with an unfinished plan.
- **What is usually missing**: in one study 40% of ninth-graders made claims without evidence or reasons ([Montana State](https://scholarworks.montana.edu/handle/1/14799)); students name counterarguments less often than claims and facts ([review](https://link.springer.com/10.1186/s40862-023-00241-1)). → "Why does that support your answer?" and "Someone who disagrees" have their own fields.
- **Not answering the question** is a common way to lose marks, often because of a misread "discuss" or "to what extent" ([Oxford](https://ox.ac.uk/sites/files/oxford/RESOURCE_Answering+the+question.pdf), [Cambridge Assessment](https://ocr-live-prd95.cambridgeassessment.org.uk/news/how-important-are-command-words/), [ACCA](https://www.accaglobal.com/ie/en/student/sa/study-skills/verbs-fundamentals.html)). → The question's own words are explained.
- **Questions or finished text from AI**: Socratic questions helped with ideas, auto-complete got in the way ([arXiv](https://arxiv.org/html/2503.11915v1)). But 17 Norwegian pupils often told a bot that only asks "don't know" ([Frontiers 2026](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2026.1740044/full)).
- **Khan Academy's Writing Coach** goes in steps and doesn't write the outline ([Khan](https://blog.khanacademy.org/meet-khanmigo-writing-coach-helping-learners-become-better-writers)). Most other outline tools do write it. [Thesify](https://www.thesify.ai/writing/essays) doesn't.
- **Scrivener's corkboard**: moving a card moves the text with it ([Literature & Latte](https://www.literatureandlatte.com/blog/organize-your-scrivener-project-with-the-corkboard), the maker). → Moving a point moves its paragraph.
- **Honest students are accused of using AI** and keep drafts as proof ([EdSource 2026](https://edsource.org/2026/i-was-wrongfully-accused-of-using-ai-to-write-an-essay-and-my-grade-dropped-a-letter/771989?amp=1), [NPR](https://www.npr.org/2025/12/16/nx-s1-5492397/ai-schools-teachers-students), [The Star](https://www.thestar.com.my/tech/tech-news/2025/05/21/a-new-headache-for-honest-students-proving-they-didnt-use-ai)). → Idea for later: keep earlier versions of an essay, for the student alone.

## Cycle 47: explaining to somebody who asks

Read as search results, not whole pages.

- **Teaching helps the one who teaches**: a small to medium effect, larger when the listener answers and asks ([Kobayashi 2019](https://zendy.io/title/10.1111/jpr.12221), [perspective](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.02755)). → The host's questions follow from the answer.
- **Out loud beats in writing**: a small effect on understanding (0.29), larger when spoken, above all for hard texts ([study and small meta-analysis](https://dspace.library.uu.nl/bitstream/handle/1874/413782/1_s2.0_S0959475220307337_main.pdf?sequence=1)). A chat with an invented friend added nothing to writing ([PLOS ONE 2021](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8062030/)). Some studies found no effect or a harmful one ([review 2022](https://link.springer.com/doi/10.1007/s10648-021-09643-4)). → Talking is the first button; typing works everywhere.
- **An AI pupil that knows too much** makes people teach less; "why" and "how" questions made the talk richer ([AlgoBo](https://arxiv.org/html/2309.14534v2)). → The host may not show that she knows the material.
- **Duolingo's video call** promises no penalty for mistakes and shows a transcript afterwards ([Duolingo](https://blog.duolingo.com/video-call), the maker). I found no independent numbers about fear of speaking.
- **Interviewers**: short questions, listen, and leave the list for a good follow-up ([Descript](https://descript.com/blog/article/how-to-write-interview-questions-that-get-the-best-from-your-guest), [Spotify](https://creators.spotify.com/resources/podcast-interview-questions)).
- **NotebookLM** now keeps the place in an episode and plays offline ([App Store](https://apps.apple.com/my/app/id6737527615)). Both are here already. Making one takes minutes and sometimes fails ([Android Central](https://www.androidcentral.com/apps-software/ai/the-notebooklm-app-for-android-kept-making-me-want-to-go-back-to-the-website)).
- **How long people listen**: numbers going around have no clear source ([Podder](https://www.podderapp.com/post/completion-rate-benchmarks)). Not used.

## Cycle 48: a child who can't read yet

Read as search results, not whole pages.

- **Google's advice for children's apps**: no buttons with only text, and answer with sound and picture together ([Google](https://developers.google.com/building-for-kids/designing-engaging-apps)). → A loudspeaker, a light on what is said, and the answer said when it's tapped.
- **Tests for grades K to 1** have a play button per question and one for the answers ([Imagine Galileo](https://help.imaginelearning.com/hc/en-us/articles/360057790754-Student-experience-in-the-Grade-K-1-Imagine-Galileo-ELA-Benchmark-test)); [Zearn](https://help.zearn.org/hc/en-us/articles/115006258507-Audio-Supports-in-Independent-Digital-Lessons) reads kindergarten prompts by itself. → On from the start up to grade 2.
- **Older students**: reading aloud helped with word problems that are hard to read, not with plain sums; middle students who kept switching it on and off did worse ([Digital Promise](https://digitalpromise.org/2026/04/20/when-text-to-speech-helps-in-math-and-when-it-does-not/), [Education Week](https://www.edweek.org/teaching-learning/students-can-hear-questions-aloud-when-they-take-many-tests-does-it-help/2026/04?view=register)). → Off by default from grade 3, and once on it stays on.
- **Highlighting** words in time with the voice drew the eyes but taught nothing extra ([study with children](https://hal.archives-ouvertes.fr/hal-01575227)). → Only the whole question or answer is lit.
- **Short spoken instructions with a picture**; small children lose patience ([A List Apart](https://alistapart.com/article/kids-4-6-the-muddy-middle/)).
- **Duolingo ABC**: parents like how it structures reading; some want fewer celebrations ([Common Sense](https://www.commonsensemedia.org/app-reviews/duolingo-abc-learn-to-read)).
- **Browsers** don't speak before the first touch ([Chrome](https://groups.google.com/a/chromium.org/g/blink-dev/c/WsnBm53M4Pc)). → After a reload it waits for the button.
- Nothing found about what parents say of the narrator in Khan Academy Kids.

## Cycle 49: flashcards without looking

Read as search results, not whole pages. No Reddit threads came up.

- **Anki users ask for hands-free review.** Its timer turns cards but doesn't rate them ([forum: hands-free with voice ratings](https://forums.ankiweb.net/t/hands-free-srs-with-voice-ratings-hands-free-srs-mit-sprachbewertung/70861), [cards like a playlist](https://forums.ankiweb.net/t/play-card-audio-in-sequence-like-a-playlist/66189), [hands-free operation](https://forums.ankiweb.net/t/hands-free-operation-of-anki/23496)). One wish: listening shouldn't count as right or wrong. → No tap, no rating.
- **Saying the answer** beats only thinking it, a little (0.17 in a review of studies, more for hard material), and in 8th grade science it made no difference ([review 2025](https://link.springer.com/article/10.1007/s10648-025-10040-4), [8th grade](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12292154/)). → "Say the answer out loud, then listen."
- **Walking while learning words**: better recall later in some experiments with young adults ([2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4114134), [2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7186412)), nothing in a small pilot ([Montana](https://scholarworks.montana.edu/xmlui/handle/1/15946)). → No promise about it in the app.
- **Pimsleur** lives from the pause before the answer; people like it for the commute and find it monotonous after months ([FluentU](https://www.fluentu.com/blog/reviews/pimsleur-review/), [Lingopie](https://lingopie.com/blog/pimsleur-review/), a competitor). → The pause is the heart of it, and its length can be chosen.

## Cycle 50: chance

Three searches, read as results and not whole pages. No controlled study turned up that measures whether simulating cures the wrong idea.

- **The wrong idea**: after a streak, the other result feels due. Class activities let students throw or toss long rows and look for streaks ([Texas Instruments](https://education.ti.com/en/activity/detail/gamblers-fallacy-lucky-streaks-and-slumps), [GambleAware NSW](https://www.gambleaware.nsw.gov.au/-/media/files/maths-stage-4-school-resources/doc23-027421-ga_sr_maths_stage4_lesson04_feb24.ashx)). A class demonstration showed that random processes don't correct themselves; students liked it, learning wasn't measured ([Riniolo and Schmidt](https://experts.mcmaster.ca/display/publication1434253)). → The lesson tests the claim "it has to come now".
- **Small and large runs side by side** (10 flips against very many) is how teachers show the law of large numbers ([Leavy and Hourigan](https://www.mic.ul.ie/sites/default/files/uploads/146/2014%20NCEMSTL_LeavyHourigan_LawofLargeNumbers.pdf)). → One scene goes 10, 300, 10,000 and goes on from the same start.
- **Guess first, then watch** is the usual order with simulations; one comparison found about the same gains as direct teaching, so the picture alone is no miracle ([paper](https://core.ac.uk/download/440346884.pdf), [Indiana](https://pcl.sitehost.iu.edu/papers/groundedSimulations.pdf) on graphs that students misread). → A question comes before each answer, and the voice explains.
- Worked out here: ten throws without a six happen with (5/6)^10 = 16.2 %, about one player in six.

## Cycle 51: mistakes

Three searches, read as results and not whole pages. Nothing turned up about what students think of Duolingo's own mistakes practice, and no Reddit threads.

- **Corrected errors come back.** In a study with general-knowledge questions students got 86 % of their errors right when asked again at once, and 56 % a week later ([Duke](https://today.duke.edu/2012/02/hypercorrection)); the errors they had been surest of returned most ([study](https://pubmed.ncbi.nlm.nih.gov/21989771/)). In a college class surer errors were corrected better ([2018](https://pubmed.ncbi.nlm.nih.gov/29781391/)), but as far as the summary says nobody looked again later. → Our list let a question go after two right answers in a row, even in the same minute. Now there are two days in between.
- **Wrong answer journals** are advice from tutors and forums, not something studies prove. They say: write down why, solve it again without looking, look for patterns ([7Sage](https://7sage.com/blog/building-a-wrong-answer-journal), [Memphis](https://www.memphis.edu/law/student-affairs/mcpatternsquestions.pdf)). Many find keeping one more work than it is worth ([7Sage forum](https://7sage.com/discussion/56141/unpopular-opinion-most-wrong-answer-journals-take-more-time-than-they-re-worth)). → The app keeps it by itself: what was said, what is right and why.
- **Being told "wrong" without a reason** is a complaint about Duolingo ([Trustpilot](https://uk.trustpilot.com/review/duolingo.com?page=6)). → The reason is one tap away.

## Cycle 52: going on

Four searches, read as results and not whole pages. Nothing turned up about NotebookLM and lost places, or about whether a recap helps when a video is taken up again.

- **Losing your place is what listeners are angry about**: [Spotify episodes starting over](https://community.spotify.com/t5/Ongoing-Issues/Podcast-episodes-start-over-from-the-beginning-on-Android/idi-p/7225791), [Plex losing the place](https://forums.plex.tv/t/plex-podcasts-doesnt-save-place-on-android/663627), and Apple's Up Next [changing by itself](https://discussions.apple.com/thread/253194359). → One thing to go on with, chosen by one plain rule (the newest that isn't finished), and no queue that fills itself.
- **People like to finish what they began.** A 2025 [meta-analysis](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html) finds that interrupted tasks tend to be taken up again, but not that they are remembered better. → Showing it is enough; no reminder and no message needed.
- **Course videos** are left early more often when they are long or watched again ([edX](https://up.csail.mit.edu/other-pubs/las2014-juhokim-peaks.pdf)), and in some course systems the place is lost on another device ([Thinkific](https://support.thinkific.com/hc/en-us/articles/360047765174-Do-videos-start-from-where-a-student-left-off)). Ours too: noted in PROGRESS.

## Cycle 53: playing with chance

Four searches, read as results and not whole pages. Other probability playgrounds that students like didn't turn up.

- **Telling doesn't cure wrong ideas about chance**; a guess that meets what really happens may ([teachers' handout](https://nctm.confex.com/nctm/2012AM/webprogram/Handout/Session8868/KimminsWinters.pdf)). Simulations helped many students but far from all ([dissertation](https://openscholar.uga.edu/record/19958/files/bruce_mary_h_201205_phd.pdf)). → Guess first, then throw. One game won't settle it, and the notes don't claim so.
- **"It's chance, so everything is equally likely"** is a known mistake, also about two dice ([review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4310748/)). → The race.
- **Made-up coin rows switch too often** and have too few long stretches ([Falk and Konold](https://srri.umass.edu/sites/srri/files/FalkKonold1997/index.pdf), [NRICH](https://nrich.maths.org/7250/note), [Arizona's lesson](https://archive.math.arizona.edu/ime/g-teams/Profiles/DL/coinflips.pdf)). Nobody can say for sure whether one row is made up. → The app says how rare such a row is, never "this is fake".
- [Seeing Theory](https://seeing-theory.brown.edu/) is liked for one control and one picture at a time. → One thing to press at each step.

## Cycle 54: what happens to a link

Three searches, read as results and not whole pages.

- **Shared AI chats ended up in search engines** again and again: Grok's [more than 300,000](https://www.tomsguide.com/ai/hundreds-of-thousands-of-grok-chatbot-conversations-are-showing-up-in-google-search-heres-what-happened), and in July 2026 [Claude's](https://www.malwarebytes.com/blog/privacy/2026/07/shared-claude-chats-were-searchable-on-google). → Our share pages said nothing to search engines either. Now they do.
- **Blocking a page in robots.txt is not the same as hiding it**: then the engine never reads "noindex" ([Google](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [what went wrong elsewhere](https://searchenginejournal.com/indexed-claude-chats-show-why-disallow-is-not-noindex/583852)). → A header, and no block.
- **Link pictures**: a whole address, at least 300 px wide, under 600 kB by [WhatsApp's own page](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/); others say 300 kB. → 1200 × 630, 38 kB.

## Cycle 55: naming parts

Five searches, read as results and not whole pages. What students say about labelling apps didn't turn up.

- **Being asked beats looking again in anatomy**: 13% more after six months in [one course](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8368804/). For pictures without meaning [no such effect was found](https://www.colorado.edu/lab/cowell-lab/media/68). → Look first, then without names, and every part comes with its job, not only a name.
- **Blue vessels in drawings may teach that blood is blue** ([a teacher](https://sites.miamioh.edu/exemplary-science-teaching/2019/02/what-do-you-mean-my-bloods-not-blue/)), and left and right get swapped. → The heart says both in words.
- Quizlet's free diagrams stop at [eight places](https://help.quizlet.com/hc/articles/360029631292). → Ours have up to ten, and nothing to pay.

## Cycle 56: the heart, and naming things in a moving picture

Three searches, read as results and not whole pages.

- **Many people think blood makes one round.** In a [Finnish study with drawings](https://link.springer.com/doi/10.1007/s11251-012-9212-y) a third of 60 medical students did, and some still did after the course. Others swap left and right ([Victoria's page for teachers](https://www.education.vic.gov.au/school/teachers/teachingresources/discipline/science/continuum/Pages/circulatory.aspx) says students may not know that blood runs one way only). → The lesson is about exactly this: two rounds, a figure eight, and a question about where the blood goes next.
- **Lighting up what is being said** in a film about the heart [helped in one study](https://repub.eur.nl/pub/12095/PSY-2007-005.pdf), also for the parts that weren't lit, and changed nothing in others by the same people. A [review](https://link.springer.com/article/10.1007/s10648-009-9098-7) is careful too. → We light parts because the name has to find its place, not because it surely teaches more.
- Pressures (about 25 and 120 mmHg) and the wall that is about three times as thick come from study guides, and [OpenStax](https://openstax.org/books/pharmacology/pages/16-1-introduction-to-the-heart-circulation-and-blood-flow) gives the same reason without the numbers. They match what I know of a healthy adult at rest.

## Cycle 57: when a tutor helps

Six searches, read as results. The pages themselves (Chalkbeat, NBER, IZA, EdWorkingPapers, NN/g) can't be opened from here.

- **A tutor behind a button is hardly used.** In a two-year trial in 18 middle schools students wrote to Khanmigo in only [17 % of the sessions in which they made a mistake](https://www.nber.org/papers/w35620), mostly with bare answers. → Help has to come to the mistake, not wait in a menu.
- **Right after a mistake it helps.** In a trial with [more than 6,000 students](https://www.nber.org/papers/w35621) a tutor that stood beside the exercise and didn't give the answer made the next try better. Students also did fewer questions, and the gain a week later was small and uncertain. → A hint and one more try at the mistake; no promise that they learn more.
- **Trying again isn't proven to be better than being told.** [Marsh and others](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Marsh_Lozito_Umanath_Bjork_Bjork2012.pdf) write that "answer until correct" seems to work as well as showing the answer. Saying why beats only right or wrong ([2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7550480/)). → One more try and not endless ones, a reason with it, and the answer always one tap away.
- **Students ask not to be shown the answer at once**: a wish on [Khan Academy's forum](https://support.khanacademy.org/hc/es/community/posts/360019217132/comments/360012839072).
- **An empty chat needs examples to tap**, where they can be seen ([NN/g](https://www.nngroup.com/articles/prompt-suggestions/)). → Ours stood under the fold on a phone. Now they fit on the first screen.

## Cycle 58: the youngest

Six searches, read as results, not as whole pages.

- **Six to eight is a group of its own.** NN/g tests [3–5, 6–8 and 9–12 separately](https://www.nngroup.com/articles/children-ux-physical-development/); clicking works, dragging far is hard. A [guide for children's design](https://www.smashingmagazine.com/2024/02/practical-guide-design-children/) asks for large text and large targets. → Make ten is only tapping, with big numbers.
- **Counting on a frame or a line works.** Four times 15 minutes of a [number board game](https://pubmed.ncbi.nlm.nih.gov/18801120/) helped preschoolers from poorer families place numbers; the same game with colours didn't. The groups were small (36 children in [one study](https://ies.ed.gov/ncee/WWC/Study/73675)), and they were younger than ours.
- **Seeing how many without counting** goes to about 4 or 5; more is [seen as parts](https://ies.ed.gov/ncee/rel/math-young-children/pdf/TMYC_Mod1_Subitizing_Developmental_Progression.pdf). → Rows of five. I found no study of ten frames and adding in grade 1 with more than a handful of children, so we promise nothing.
- **Going over ten**: schools teach it as [filling the ten first](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s1-capture-10). → The dots move and show it.
- **What parents dislike** in maths apps: [paywalls and distractions](https://www.commonsensemedia.org/app-reviews/prodigy-kids-math-game/user-reviews/adult), and [time pressure that upsets children](https://www.commonsensemedia.org/website-reviews/explorelearning-reflex/user-reviews/adult). → No clock.
- **Rules everyone at the table understands**: the makers of [Mario Party](https://gamegene.app/en/library/records/claims/95829afa-8a94-43ca-ac4a-6c8396e7da2c?utm_source=mcp) kept them plain so a family can play. → One question, one touch.

## Cycle 59: the Moon, day and night, the seasons

Four searches, read as results and abstracts, not as whole papers.

- **The commonest wrong answer is the Earth's shadow** ([NSTA](https://www.nsta.org/phases-moon)). It only falls on the Moon in an eclipse. → The lesson and the first card say so.
- **From space and from here, side by side.** Seeing the Moon's way from space helped five of six students aged 12 to 14 ([planetarium study](https://link.springer.com/article/10.1007/s11165-015-9460-3)); a tiny group. → Every sky picture shows both.
- **Changing the point of view is the hard part** for children; a Japanese sixth-grade class did better with a model that puts [the observer in the middle](https://www.jstage.jst.go.jp/article/sjst/63/1/63_B21013/_article/-char/en). → The dotted line from the Earth to the Moon, and the hint "go from the Earth to the Moon with your eyes".
- **Children also show day and night with their hands**, from both points of view ([Frontiers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.01123/pdf)). → Move it yourself, don't only watch.
- **An animation isn't better by itself.** A thesis with grades 5 and 6 compared drawings, animations and models and found [no clear winner](https://physics.byu.edu/docs/thesis/831). → We promise nothing, and let the student place the Moon.
- **Seasons**: many think the Earth is closer to the sun in summer, partly because of [drawings with a stretched way round](https://indico.unina.it/event/73/contributions/1042/attachments/359/639/2010_-_How_different_variants_of_orbit_diagrams_influence_students.pdf); [McGill](https://www.mcgill.ca/sciedchantier7/evidence-based-interventions/earth-and-space-science-seasons) lists the same mistake. → A circle, a leaning axis, and a rule for the AI.
- **Facts used**: the round takes about [29.5 days](https://science.nasa.gov/moon/moon-phases); a daytime moon is easiest to find in the [afternoon, in the week before full moon](https://earthsky.org/space/when-can-you-see-a-daytime-moon/).
- **How a class does it**: turning around a lamp with a ball in the hand ([NASA JPL](https://www.jpl.nasa.gov/edu/resources/lesson-plan/moon-phases/)). An idea for later: "do it at home" after the lesson.

## Cycle 60: the seasons, and how to answer a wrong belief

Two searches, read as results and abstracts. More about the seasons is in cycle 59.

- **Say the wrong belief out loud, then answer it.** Over 44 comparisons with 3,869 students, texts that do this helped moderately more than plain ones ([g = 0.41](https://link.springer.com/article/10.1007/s10648-021-09656-z)); a [review of 76 studies](https://par.nsf.gov/biblio/10629626) found the same direction. But with [161 medical students](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7409498/) a plain correct explanation did as well. → Every lesson keeps its "Many think / Really" scene, next to a full explanation.
- **A fact that doesn't fit opens the door.** Lessons with [January and July distances](https://www.bu.edu/gk12/jason/whatcausestheseasonslesson.html), and a [Google Earth study](https://educ.jmu.edu/~whitmesj/GEODE/RFTS/RFTS_Published.pdf), start with something the usual answer can't explain. → "Closest to the Sun, in January", then a guess before the explanation.
- **Teachers who know the usual wrong answer teach better** ([NPR on a Harvard study](https://www.npr.org/sections/ed/2016/04/16/473273571/why-teachers-need-to-know-the-wrong-answers)). → Every wrong option has its own reply.
- **One sentence isn't enough**: the lean, the angle of the light and the length of the day are three ideas ([Cornell's teacher pages](https://nsdl.library.cornell.edu/websites/wiki/index.php/MiddleSchoolPortal/The_Reasons_for_the_Seasons.html)). → Three scenes, one for each.

## Cycle 61: what goes wrong between a student and an AI

Six searches, read as results and documentation excerpts.

- **"200 OK" doesn't mean it worked.** OpenRouter sends the status before it knows how an answer ends, so an error can come [in the body](https://openrouter.ai/docs/api/reference/errors-and-debugging) or [in the middle of a stream](https://openrouter.ai/docs/api/reference/streaming). → Both are checked now.
- **Hidden thinking uses the same room.** An answer can come back empty with `finish_reason: "length"` because the thinking used everything up ([same page](https://openrouter.ai/docs/api/reference/errors-and-debugging)). → Asked again with twice the room; more room for the tutor.
- **Empty answers cost nothing** ([OpenRouter](https://openrouter.ai/docs/guides/features/zero-completion-insurance)). → Trying another model after one is cheap.
- **Express 4 doesn't catch errors in async code**; the request can hang ([Express](https://expressjs.com/en/guide/error-handling/)). → Found one such place, the daily limit check.
- **Vercel** ends a function at its limit, and only tells it that the visitor left if [cancellation is switched on](https://vercel.com/docs/functions/functions-api-reference).
- **Students complain about exactly this**: notes that cover only half of an upload, long videos that don't load, errors on every try ([reviews of StudyFetch](https://uk.trustpilot.com/review/studyfetch.com)). → The long YouTube lecture came first.
- **Waiting**: a longer wait can even seem thoughtful, but people [ask less afterwards](https://arxiv.org/pdf/2611.33050), and a [countdown of the time left frustrates](https://arxiv.org/pdf/2610.23336). → Text as it comes, no countdown.

## Cycle 62: fractions, and players in right-to-left languages

Nine searches, read as results and excerpts.

- **A quarter of an hour helps.** Children in grade 4 and 5 heard briefly how to cut the line into parts and then [placed fractions in a game with feedback](https://pmc.ncbi.nlm.nih.gov/articles/PMC5074569); their estimates and comparisons improved. → The answer shows the cuts and counts them in hops.
- **It isn't magic.** Another study found [no gain from number line training](https://sites.temple.edu/cognitionlearning/files/2021/08/Tian-et-al-2021.pdf) on estimates, and a [game without explanations](https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PAE/Team/Schneider/NuraydinEtAl2022_FractionGame.pdf) helped placing but not calculating. → We promise nothing, and link to the maths workspace for calculating.
- **Typical mistakes**: [taking the whole line for 1, and counting marks instead of distances](https://crdg.hawaii.edu/developing-teacher-expertise-mathematics/modules/facilitator-resources/facilitator-fractions-resources/Session4/resources/s04_p6_mathnotes_numberline-student-thinking.pdf); [whole-number logic, in most errors of struggling fourth graders](https://files.eric.ed.gov/fulltext/EJ1139514.pdf). → Named when the place fits.
- **Decimals**: about [40% of Australian fifth graders think longer is larger](https://extranet.education.unimelb.edu.au/SME/TNMY/Decimals/Decimals/tests/incidenc.htm). → 0.35 and 0.4, 0.08 and 0.8 are in the sets.
- **The US guide for teachers** asks for [number lines as the main picture](https://ies.ed.gov/ncee/wwc/PracticeGuide/15) for fractions, decimals and percentages together. → One line, "the same place".
- **Reviewers of Slice Fractions** like that [help comes when a child is stuck](https://www.commonsensemedia.org/app-reviews/slice-fractions), and miss it [where it doesn't](https://www.techlearning.com/resources/adorable-woolly-mammoth-stars-in-math-app). → "Show the parts" is there from the start.
- **How hard?** [Battleship Numberline](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf) tested that with tens of thousands of players; I couldn't read the result. → Easy ones first.
- **Players in Hebrew and Arabic**: advice differs, but [Wikimedia](https://phabricator.wikimedia.org/T44471), [VLC](https://code.videolan.org/videolan/vlc-ios/-/merge_requests/580) and [Moodle](https://tracker-old.moodle.org/browse/MDL-61020) keep the controls or the bar running to the right.

## Cycle 63: what a few children prove, and a page with many games

Four searches, read as results and excerpts only.

- **Students fill in the square without understanding it**: [clinging to the steps, and missing the role of chance](https://researchrepository.ru.ac.za/bitstreams/ce7dfdda-e585-417e-91de-a43053102542/download) (South Africa, 1990); [finding the letters a parent passes on is the hard part](https://discovery.ucl.ac.uk/10184518/1/Moodelly%20et%20al%202023%20SSR%20Unpacking%20procedural%20and%20conceptual%20difficulties%20in%20solving%20problems%20in%20genetic%20crosses.pdf) (Mauritius, 2023). → The two letters of a field light up, and after each square twelve peas are grown by chance.
- **A simulation alone isn't enough.** [Training with simulated data may need explanation beside it](https://pmc.ncbi.nlm.nih.gov/articles/PMC8889191), and [students can read the wrong thing into a simulation](https://jse.amstat.org/v22n3/watkins.pdf). → After every answer the app says what the children did or didn't prove, with the number.
- **Few or many?** Understanding of sample size [doesn't simply grow with age](https://dx.doi.org/10.1007%2FBF00385927). → Four at a time, so that growing more is the student's own decision.
- **Dragon genetics games**: [Geniverse helped when it was used as intended, not on average](https://link.springer.com/10.1007/s10956-017-9724-y), and tasks where the [letters are hidden](https://press.etc.cmu.edu/articles/geniverse) come after open ones. → First the open square, then the hidden letter. We promise nothing.
- **Grid or list?** [Pictures get more attention in a grid, text in a list](https://www.realeye.io/blog/post/list-vs-grid-which-product-layout-drives-more-sales-on-smartphones/) (a company's own test), and [grids suit choosing by picture](https://babich.biz/blog/mobile-ux-design-list-view-and-grid-view). → Games are chosen by picture, so they stand in a grid.

## Cycle 64: talking to a tutor

Five searches, read as results and excerpts only.

- **Being cut off while thinking** is the loudest complaint about voice modes: [language learners](https://community.openai.com/t/feature-request-advanced-voice-mode-keeps-interrupting-me/962909) and people with ADHD say they lose the thought. A [review](https://allthings.how/chatgpt-advanced-voice-mode-review-fun-and-impressive-but-not-the-promised-game-changer-yet/) missed a button to hold while talking, and OpenAI [later let people pause](https://ghacks.net/2025/03/25/openai-updates-chatgpt-voice-mode-for-more-natural-and-engaging-interactions). → Two seconds to go on, and a tap to send at once.
- **No single pause length fits everybody**, says a [patent on the subject](https://patents.google.com/patent/US11062696B2/de). → If students complain either way, make it a setting.
- **Speaking or typing?** Studies found [equal learning](https://pubmed.ncbi.nlm.nih.gov/21443377/), with typing a little better for very motivated students. → Talk mode is a choice, not the better way, and we don't claim it is.
- **After a breakdown** people first [say the same thing again](https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2022.791704/pdf), and it helps to [know why it went wrong](https://par.nsf.gov/servlets/purl/10302227). → The question stays on screen with "Try again", and a broken-off answer is called that.
- **Players on phones**: a [guide](https://www.cincopa.com/learn/best-practices-for-mobile-first-video-player-ui) calls a visible play button essential. I found no study about controls below the first screen.

## Cycle 65: reading graphs

Four searches, read as results and excerpts only.

- **The graph as a picture of the ground** is the best-known misreading, and [height taken for speed](https://mste.illinois.edu/murphy/Papers/PrelimCh2.html) the second: in one study up to half of the students picked the slower object as the faster one. → These two are the wrong answers in "Read the graph", each with its own explanation.
- **University students too** often [draw a speed graph that looks like the distance graph](https://link.aps.org/doi/10.1103/PhysRevSTPER.9.010107). → The game isn't only for young ones. Speed graphs would be a good third part.
- **Seeing what your own graph would do** is why Desmos made [an activity where a sketch is acted out](https://blog.desmos.com/articles/carnival/): the student sees the consequence and doesn't need a mark. → Two walkers side by side. Our setting, drawing and rounds are our own.
- **Walking in front of a sensor** to match a graph is [a classic physics lab](https://physics.wwu.edu/walking-position-and-velocity-motion-sensor). → A phone can't measure that, but it can show a walk.
- **Matching stories and graphs** is the heart of [a well-known school lesson](https://map.mathshell.org/lessons.php?taskid=658). I found no numbers about how well it works.

## Cycle 66: when a moving picture teaches

Four searches, read as results and excerpts only.

- **Moving pictures beat still ones, but not by much**: [d = 0.37 over 26 studies](https://wikicap.ulb.be/images/e/ef/Hoffler_Leutner_2007.pdf), and later [g = 0.23 over more of them](https://tecfa.unige.ch/perso/sandra/pdf/Earli2016_berney_betrancourt_FINAL.pdf). They help most [when the change itself is what has to be learned](https://link.springer.com/article/10.1007/s11251-021-09541-w). → A walk and its graph are exactly that; a moving decoration isn't.
- **What moved is gone.** That is the usual reason why films help little; [stopping and going at one's own pace](https://link.springer.com/article/10.1007/s11423-012-9276-z) is the usual answer. → The line stays, and footprints stay for every second.
- **Seeing the graph grow beside the movement was not enough**: a [study with the two side by side](https://projects.cos.ncsu.edu/physics_ed/Articles/Simultaneous_Motion_JRST.pdf) found no big advantage over ordinary lessons. In labs where students move themselves it works. → Watching is only the start: three questions in the lesson, then the student draws.
- **Say first what will happen**: students who predicted a demonstration were [about 20% more likely to see correctly what happened](https://link.aps.org/doi/10.1103/PhysRevSTPER.9.020113), even when the prediction was wrong. → "What will the line do now?" comes before Wave turns round. I found no study of this with videos.
- **A bar to drag** through an animation lies [between a still picture and a film](https://www.animations.physics.unsw.edu.au/appendices/Appendix9.pdf). The same authors warn that beginners then look at what stands out, not at what matters. → Dragging is offered only beside a question, which says what to look for.

## Cycle 67: low screens and scrolling

Eight searches, read as results and excerpts only.

- **11.6 inch with 1366 × 768 is a usual school laptop**: a [K-12 supplier calls it the staple](https://ctl.net/blogs/insights/11-6-vs-12-2-chromebooks-understanding-the-impact-on-student-learning), and [shops list it for education](https://www.journeyed.com/item/Lenovo/Lenovo+Laptops/1815858). Among all desktop screens it is now a small part ([StatCounter](https://gs.statcounter.com/screen-resolution-stats/desktop-ww)); no numbers for students were found. That about 640 pixels are left for a page is our own estimate.
- **Scrolling makes hard texts harder**, most of all for readers with a smaller working memory: [Sanchez and Wiley, 2009](https://quartz-digitalbrain.pages.dev/To-scroll-or-not-to-scroll.pdf). That study is about texts, not games. → Picture, question and answers in one view.
- **Words near the picture help**: [g = 0.63 over 58 comparisons](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........04cb527aa23bcab8284e6ebdd56359d5). [Not every study agrees that distance matters](https://pure.tudelft.nl/ws/portalfiles/portal/213485394/Applied_Cognitive_Psychology_-_2024_-_Zhang_-_Does_presentation_size_of_instructional_materials_influence_the.pdf).
- **Students get stuck on such screens**: [two children on Chromebooks couldn't reach the whole lesson](https://support.agilix.com/hc/en-us/community/posts/14201812855956-Scroll-Issues) of another learning site.
- **How others handle height**: [ask for the height in CSS, add a breakpoint where something breaks](https://ishadeed.com/article/vertical-media-queries/), and [let bars that stay on top go when there is little room](https://www.w3.org/WAI/WCAG21/Techniques/css/C34). → `low:`. Idea for later: let the top bar scroll away on low screens.

## Cycle 68: reading a list from a photo

Four searches, read as results and excerpts only.

- **Others have it, some for money**: Quizlet's [scan is for Plus subscribers](https://help.quizlet.com/hc/en-au/articles/360030936511-Creating-a-set-by-scanning-a-document); [cabuu](https://apps.apple.com/app/id1471147058) reads printed and handwritten lists and came from a school setting. [phase6](https://apps.apple.com/us/app/id441493173) sells ready lists for school books instead.
- **Models that read pictures write wrong words and sound sure**: in a test of many scripts [most mistakes were words in the wrong alphabet](https://arxiv.org/pdf/2604.12978), and models rarely said "I can't read this". In Arabic manuscripts [invented text was a main kind of mistake](https://arxiv.org/pdf/2608.22366). → The code looks for the wrong alphabet itself; the photo stays beside the list.
- **Mistakes in shared sets stay there**: Quizlet [says so itself](https://help.quizlet.com/hc/en-au/articles/360030894831-Typos-or-incorrect-information). → Doubtful words are looked at before the list is saved.
- **Making cards yourself helps in some studies** ([five of six experiments, equal time](https://michellemillerphd.substack.com/p/r3-21-january-8-2024-do-students)) **and not in others** ([review: ready-made cards did better more often](https://pmc.ncbi.nlm.nih.gov/articles/PMC9485613)). → No reason to make students type; comparing each word is a first look at it.

## Cycle 69: a true story as a lesson

Six searches, read as results and excerpts only. Snow's own book couldn't be opened from here.

- **What happened**: [more than 500 fatal attacks in ten days](https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_d.html); [over seventy men in the brewery, none badly ill, their own well](https://breweryhistory.com/wiki/index.php/Huggins_and_Dr_Snow%27s_Cholera_Investigations); [the workhouse: 535 people, five deaths, its own well](https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_a.html); [the bottle that a cart took to Hampstead](https://www.londonmuseum.org.uk/collections/london-stories/john-snow-cholera-broad-street-pump/).
- **What is usually told wrong**: the handle came off [on 8 September](https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5334a1.htm), and [new cases had already dropped by then](https://johnsnow.matrix.msu.edu/broadstpump/snow-the-pump-handle/). → One host tells the popular ending, the other corrects it.
- **The man who wanted to disprove it**: [Henry Whitehead](https://en.wikipedia.org/wiki/Henry_Whitehead_(priest)) found the first ill baby and [the leaking pit beside the well](https://www.sciencehistory.org/stories/magazine/john-snow-hunts-the-blue-death/). Whether that baby had cholera [was doubted by its doctor](https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_e.html); the episode only says "fell ill".
- **Do stories teach better?** Being drawn into a story [seems to help people remember](https://www.onfiction.ca/2013/04/transportation-and-levels-of-processing.html), and [how the story is built matters](https://jcom.sissa.it/article/1534/galley/7250/download/). No study was found that compares a story with a talk in podcasts. → The idea to learn is what solves the case, as the "story" style already asks.

## Cycle 70: taking away over ten

Two searches, read as results and excerpts only.

- **Over ten is the hard step**: [an eight-month study in four Swedish first grades](https://link.springer.com/article/10.1007/s10649-024-10339-z) built on parts of numbers and on ten as a stop on the way, and says that young children don't easily find this by themselves. [127 pupils in grades 3 and 4](https://www.merga.net.au/common/Uploaded%20files/Annual%20Conference%20Proceedings/2023%20Annual%20Conference%20Proceedings/Research%20Papers/MERGA45_2023_Hopkins_RP281_Final.pdf) were asked how they do it; stopping at ten counts as a real strategy there, unlike counting one by one.
- **How it is taught**: [first take away until ten](https://www.nagwa.com/en/videos/257198720723); [two frames of ten, so that children use the ten](https://im.kendallhunt.com/K5/teachers/grade-1/unit-3/lesson-23/lesson.html) (there some take all from the full ten); [making ten in Colorado's grade 1 material](https://www.cde.state.co.us/node/71625). → Any dots can be taken; the explanation always shows the way over ten.
- **What goes wrong**: children [take the wrong number of dots, count the empty places, or say how many they took](https://brilliant.org/practice/kindergarten/subtraction/more-subtraction-equations/). → No more dots go than asked, a taken dot looks different from an empty place, and "how many went" gets its own answer.

## Cycle 71: maths and the direction of a text

Three searches, read as results and excerpts only.

- **It is an old problem**: [OpenOffice](https://bz.apache.org/ooo/show_bug.cgi?id=57833), [Mozilla](https://bugzilla.mozilla.org/show_bug.cgi?id=73251) and [FriBidi](https://lists.freedesktop.org/archives/fribidi/2013-April/000677.html) have reports about a minus on the wrong side. AI chats have it too: there are browser extensions only for [turning formulas round again](https://chromewebstore.google.com/detail/chat-math-rtl-fix/fbelngafemdmddffkcjlnkappimdajji), [for Firefox as well](https://addons.mozilla.org/addon/katex-direction-fix/).
- **What readers expect**: W3C says [Hebrew readers want expressions and ranges from the left, Arabic readers often from the right](https://www.w3.org/International/articles/strings-and-bidi/). How to separate such a piece: [direction and isolation](https://www.w3.org/International/questions/qa-bidi-unicode-controls).
- **Arabic has more than one way**: [right to left with Arabic letters in many schools](https://en.wikipedia.org/wiki/Modern_Arabic_mathematical_notation), [a Moroccan style with Latin letters from the left](https://www.w3.org/TR/arabic-math/), and the Western way at most universities. → From the left, like the rest of the app. Idea for later: let an Arabic-speaking student choose.

## Cycle 72: maths by ear

Three searches, read as results and excerpts only.

- **Voices drop the minus**: people report it for [VoiceOver](https://discussions.apple.com/thread/254773710), [Apple's Numbers](https://www.applevis.com/forum/macos-mac-apps/no-reading-minus-symbol-next-numbers-numbers-app), [Excel](https://techcommunity.microsoft.com/t5/excel/text-to-speech/m-p/2550184) and [a German voice at home](https://community.openhab.org/t/solved-text-to-speech-tts-output-of-negative-numbers-in-german/116727). A keyboard hyphen is worse than a real "−". → We send the word.
- **Voices can't read LaTeX**: [a 2025 paper](https://arxiv.org/abs/2506.11086) tested five voices on formulas and first had to turn LaTeX into words. → Done by code here, not by AI, so it can't make mistakes of its own.
- **Say it like a teacher, but so that it can mean only one thing**: that is the aim of [ClearSpeak](https://www.ets.org/research/policy_research_reports/publications/report/2016/jwog.html), which students preferred to older styles. [Pauses help to hear where a fraction ends](https://www.ets.org/research/policy_research_reports/publications/report/2016/jwvb.html). → Checked against this, ours could mean two things: (x + 1)/2 was said "x plus 1 over 2", 2(x + 1) "2 x plus 1", and (-3)² like -3². Now a sum inside a fraction or brackets is announced.

## Cycle 73: a video lesson for a six-year-old

Three searches, read as results and abstracts only. More about day and night is in cycle 59.

- **What children believe**: [Vosniadou and Brewer](https://indico.unina.it/event/73/contributions/1042/attachments/359/646/1994_-_Mental_Models_of_the_Day_Night_Cycle.pdf) asked children from kindergarten to fifth grade. The youngest say the Sun goes behind the hills or clouds; older ones let it circle a still Earth. → "It goes to sleep" and "The Sun goes around us" are in the lesson, each with its answer. But [others](https://ueaeprints.uea.ac.uk/82846/7/2022_CUP_Nobes_Frede_Panagiotaki.pdf) warn that a child's odd answer isn't always a firm belief. → Every wrong guess gets a friendly reply.
- **Space and ground together** are [the hard part](https://escholarship.org/content/qt12x8451p/qt12x8451p.pdf?t=sh6hfm). → Both pictures side by side, and the land turns with the little person.
- **Too fast**: a [study of 100 educational videos](https://hechingerreport.org/?p=40884) found nearly all too fast for small children. → Longer pauses.
- **Asking the child only helps if the child answers** ([172 preschoolers](https://www.proquest.com/docview/807619529/abstract/DE1765FA498C4E56PQ/1)). → The lesson waits for a tap and doesn't answer itself.
- **From the screen to the table**: [SRI](https://www.sri.com/publication/education-learning-pubs/digital-media-can-help-preschoolers-learn-real-world-science-skills/) saw some skills carry over to real things and others not; [PEEP's apps](https://www.nsta.org/blog/preschool-science-home-peep-family-science-apps) always follow a video with something to do. → The lamp and the ball, with a grown-up for the light.
- No study found about sentence length at this age; our limits are our own judgement.

## Cycle 74: what to study when there's little time

Three searches, read as results and abstracts only.

- **Topic by topic**: [Save My Exams](https://www.savemyexams.com/learning-hub/sme-articles/how-to-use-strengths-and-weaknesses-tool/) shows strong and weak topics after ten questions and suggests a few to revise. Teachers do it on paper with an "exam wrapper" ([Iowa](https://learning.uiowa.edu/sites/learning.uiowa.edu/files/2026-03/Exam-or-Assignment-Wrapper.pdf)). → Our list, from the student's own lectures. Honest limit: [one report on such wrappers](https://peer.asee.org/37120.pdf) saw no better exam scores, though students found them worth the time.
- **What to pick first**: with too little time for everything, learners do well to take what is nearly known before what is hardest ([Kornell and Metcalfe](https://psychology.columbia.edu/sites/default/files/2016-11/Metcalfe.Kornell.2005_0.pdf)); [others](https://link.springer.com/content/pdf/10.3758/s13423-017-1261-4.pdf) explain the same data differently. These are word lists, not exams. → We show the numbers and let the student choose; we don't order them to the weakest.
- **The same questions again** is a complaint about [Khan Academy](https://support.khanacademy.org/hc/hy/community/posts/360078545772-Repeated-questions); the cause was a used-up pile. → New questions first, then the ones asked longest ago.
- **Free tests**: students dislike the [limit on practice tests at Quizlet](https://waghostwriter.com/?p=84703). → Ours have none.

## Cycle 75: a podcast for a six-year-old

Two searches, read as results and abstracts only; how two hosts talk is in cycles 3 and 43.

- **What children say about a puddle**: it soaked into the ground, the Sun melted it ([NZCER](https://arbs.nzcer.org.nz/node/6722)), or it is simply gone, because water nobody can see is hard to imagine ([TERC](https://inquiryproject.terc.edu/curriculum/teacher/child_and_scientist/carol5_2.cfm.html), [NSTA](https://www.nsta.org/resources/early-years-where-did-water-go)). → Lily's guesses; the ground gets its due ("in a garden, some of it does"), and wet hair and socks come before the word air.
- **Try it**: two wet spots, one warm and one cool, is what teachers do ([ACS, kindergarten](https://acs.org/content/dam/acsorg/education/k-8/inquiry-in-action/kindergarten/k-l1.2-why-do-puddles-dry-up.pdf)). → Two plates, one spoon of water each.
- **Listening together**: in a [study of 110 families](https://joanganzcooneycenter.org/?p=26026) with children of 4 to 8, parents talked with their child about the episode in 83% of the answers, and liked getting something to do afterwards. → The experiment, and a joke for the grown-up too.
- **Short and simple** for the youngest is what guides for parents say; no study found that measured length or sentence length at this age.

## Cycles 76 and 77: trust, and speed graphs for later

- **Students want help they can check.** In a survey of about 500 students, sources and academic backing were the top wish for an AI tool ([ProQuest/Clarivate](https://about.proquest.com/es/blog/2026/students-dont-want-ai-to-think-for-them/)). Graduate students asked for confidence signs and protection against made-up answers ([arXiv](https://arxiv.org/html/2601.08697v4)). Engineering students worry about trust too ([ASEE](https://nemo.asee.org/public/conferences/374/papers/50880/download)). → The app must not judge an answer it didn't check.
- 85% of 1,047 students used AI for courses in the past year ([eWeek on Inside Higher Ed](https://www.eweek.com/news/student-voice-survey-2025/)).
- **Speed-time graphs** (for a third part of "Draw the walk"): in one study 38% got a position graph wrong and 82% a velocity graph ([PER](https://link.aps.org/doi/10.1103/PhysRevSTPER.9.010107), [arXiv on the same test](https://arxiv.org/pdf/1307.7179), [the test itself](https://moodle2.units.it/pluginfile.php/732257/mod_resource/content/1/Testing%20student%20understanding%20kinematics%20graphs.pdf)). Common mistakes: height read as speed, the graph read as a picture of the road ([Clement](https://webspace.science.uu.nl/~doorm101/proo/literatuur/Literatuur-7.html), [BEST diagnostic questions](https://spark.iop.org/sites/default/files/media/documents/BEST_PFM_2_2_Diagnostic_Two_slopes.doc)). → Idea: the same walk, drawn as distance and as speed, one under the other.
- These were read as search summaries, not in full. Not found: Reddit threads.

## Cycle 79: when the AI gets a sum wrong

- **Learners don't notice.** With mistakes planted in a statistics chatbot, 177 people reported them correctly only [about 15 % of the time](https://www.eurekalert.org/news-releases/1106876), even with a reward and tools to check. Those who met mistakes got 25 to 30 % of the practice right, the others 60 to 66 %. Beginners lost the most ([Stevens](https://www.stevens.edu/news/can-generative-chatbots-that-err-be-trusted-teachers)). -> Asking students to "check important information" is not enough. The app has to check.
- **A confident tone is what people trust** (same study). -> The correction stands right under the sentence, not in small print.
- **Khanmigo** had the same problem and now sends sums to [a calculator](https://blog.khanacademy.org/khanmigo-math-computation-and-tutoring-updates/); [Common Sense Media](https://www.commonsensemedia.org/ai-ratings/khanmigo) still calls its maths limited. -> Ours is checked afterwards by code, whatever the model does.
- **Hints by GPT-4 in college algebra**: [35 %](https://link.springer.com/article/10.1007/s40593-025-00505-6) were too general, wrong, or gave the answer away.
- **Models still slip in plain arithmetic and algebra** ([preprint 2508.09932](https://arxiv.org/pdf/2508.09932)); small models do so even with [easy decimals](https://aclanthology.org/2026.aimecon-wip.51.pdf), in fluent sentences.
- **Reviews of homework apps** complain most about answers that are "confidently incorrect" ([Unstar's reading of 1 to 3 star reviews](https://unstar.app/blog/gauth-question-ai-answer-ai-studdy-brainly-ai-homework-tutor-apps-ranked-2026), [Trustpilot on Gauth](https://pl.trustpilot.com/review/www.gauthmath.com)). Reviews like these are not a fair sample.
- **A law tutor** at an Australian university sometimes [agreed with a wrong answer first](https://www.unsw.edu.au/newsroom/news/2025/05/researchers-created-chatbot-teach-law-class-AI-messed-up). Idea for later: check "Yes, right" against the student's own sum.
- **Photomath** advises to [check first whether the exercise was read correctly](https://support.google.com/photomath/answer/14332812?hl=en). Idea for later: show what was read from a photo.
- Not found: a study of a tutor that corrects itself in front of the student. The numbers above come from summaries of the sources by the search tool, not from reading each paper in full.

## Cycle 81: the end of a video lesson

Read as search summaries, not in full.

- **Summing up in a pause** helped both memory and using the idea elsewhere, more than the pause alone; [a summary only thought, not written, did about as well](https://digitalcommons.memphis.edu/facpubs/19176). -> "Out loud or in your head".
- **But being given a summary helps too**: in an online course [writing one and reading a ready one did equally well](https://ro.uow.edu.au/sspapers/3771), and [a summary beside the video beat the video alone](https://learninganalytics.upenn.edu/ryanbaker/ACL_2023.pdf). -> Both: first your own, then ours.
- **Drawing** on top of summing up [added nothing](https://www.frontiersin.org/articles/10.3389/fpsyg.2024.1452385/full) in one study. -> No drawing task.
- **Questions inside a video** are the most studied way to make watching active ([2025 meta-analysis](https://www.scribd.com/document/924187808/Active-Learning-Strategies-in-Video-Learning-a-Meta-Analysis), abstract only). [Students are divided](https://link.springer.com/article/10.1007/s10758-024-09746-1): some watch more, others feel distracted. -> One tap goes on.
- **NotebookLM's videos** became [animated films in March 2026](https://blog.google/innovation-and-ai/products/notebooklm/generate-your-own-cinematic-video-overviews-in-notebooklm/), for the most expensive plan and in English first. None of the pages found says that the viewer has to do anything. -> Our difference stays: the student thinks along, in four languages, free.
- **Podcasts while moving**: [61 medical trainees](https://pubmed.ncbi.nlm.nih.gov/36514626/) paid as much attention on a treadmill as sitting. -> Review by ear is a fair way to study.
- Not found: what students complain about in NotebookLM's episodes in 2026, and a study of exactly this order (own summary first, then the ready one).

## Cycle 83: what is wrong with AI-made flashcards

Read as search summaries: most of these pages are blocked here. The posts are opinions of people who make such tools, not studies.

- **Wrong cards** are the growing complaint in [one- to three-star reviews](https://unstar.app/blog/quizlet-anki-brainscape-knowt-studysmarter-flashcard-study-apps-ranked-2026) of five flashcard apps, in AI-made and in shared decks alike. [Another roundup](https://www.jotform.com/ai/best-ai-flashcard-maker/) calls Knowt's AI cards uneven. -> Sums are checked by code; cards can be edited and reported (they already could).
- **How cards fail**: [questions without their context ("What year did it happen?") and answers that stand in the question](https://dev.to/alexrchen/why-llm-generated-flashcards-are-usually-bad-and-how-to-screen-them-20mi). A [team that measured its own cards](https://psi-wp-ejhvacf9byacgzhu.eastasia-01.azurewebsites.net/?p=3296) looks at one idea per card, true to the source, and a clear question. -> These are the rules and checks now.
- **"I know it" comes too soon**: students stop with a card once it [comes easily](https://www.purdue.edu/uns/x/2009b/091210KarpickeLearning.html), and that isn't the same as knowing it. Brainscape says its users [finish AI-made decks faster and stop earlier](https://www.brainscape.com/academy/flashcard-copilot-ai-generator/) (they sell another way). -> Our review brings a known card back later anyway.
- **Students want** [tools that follow their own course](https://stacker.com/stories/higher-ed/ai-hype-fades-students-still-want-smarter-study-tools), not more AI. -> Cards only from the lecture, and fewer good ones rather than 15.
- With a partner, students [judge better what they know](https://sc-pan.github.io/pdf/IZWP_2024.pdf) (title and abstract). -> An idea for study groups.
- Not found: a study that counts which mistakes AI cards have, and complaints about Turbo AI's cards.

## Cycle 84: being asked by somebody

Read as search summaries.

- **In pairs, students know better what they know.** With flashcards and a partner they remembered [about as much as alone, and judged themselves clearly better](https://www.psychologicalscience.org/conventions/archive/2020annual/paper/28897/). The authors think it's because one [has to say the answer out loud](https://sc-pan.github.io/pdf/IZWP_2024.pdf); a [thesis with the same first author](https://escholarship.org/content/qt9zd141fk/qt9zd141fk.pdf) agrees. -> The student says it, somebody else judges.
- **Parents don't need to know the subject**: read the questions, [give as few hints as possible](https://edutopia.org/article/how-parents-can-help-their-kids-studying), let the child explain. -> The three rules on the first screen; one hint only.
- **How parents help matters more than how much.** Two meta-analyses: help that [leaves the child in charge goes with better results, control with worse](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1218534), and [the amount of help hardly matters](https://www.psicothema.com/pdf/4826.pdf). Small effects, and only a link, not a cause. -> No clock, no score to beat, "Silence is fine", and the student starts it.
- **Sorting cards** into "know it" and "not yet" is [old advice to parents](https://outschool.com/study-tips/how-to-study-for-a-test). -> The same two keys.
- **Other apps**: found none with a mode for a second person holding the phone; [Quizlar](https://apps.apple.com/app/id6774943639) asks aloud and lets AI judge.

## Cycle 85: teaching sound with sound

Read as search summaries, not whole papers.

- **The usual mistakes:** students [mix up pitch and loudness, and think the air travels along](https://blogs.deakin.edu.au/sci-enviro-ed/years-5-10/sound/). Even [engineering students link pitch and volume](https://upcommons.upc.edu/server/api/core/bitstreams/33ccceec-fa4b-41ff-95d6-481d1bb8559a/content) (40 students, no percentages), and many [picture sound as a wavy line flying through the air](https://events.saip.org.za/event/34/contributions/3470/attachments/1157/1511/SAIP_PAPER_2014_Sound_Misconceptions_Derek_Fish.pdf). -> The lesson changes only one thing at a time, lights up one bit of air that stays, and says that the line shows time, not the path.
- **How it is taught:** the Institute of Physics lets students [see on a screen what changing volume and pitch does](https://iop.org/sites/default/files/2020-05/Teaching-sound-waves.pdf); an Australian course uses [a virtual oscilloscope](https://education.nsw.gov.au/content/dam/main-education/documents/teaching-and-learning/curriculum/science/pw-sound_waves-science-s5-rl.docx); PhET has [a sound simulation](https://phet.colorado.edu/en/simulations/sound-waves/teaching-resources). Not found: a study that measures whether hearing and seeing together teaches more.
- **Extra sounds can hurt:** background music and effects made [an explanation of lightning harder to learn from](https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf). -> Tones only where sound is the subject, never under the voice.
- **Numbers in the lesson:** a hovering honeybee beats its wings [about 230 times a second](https://authors.library.caltech.edu/2061) (other measurements in the same search: 227 and 234). The mosquito Aedes aegypti: 498 in [one collection of recordings and 445 to 511 in studies with tethered females](https://pmc.ncbi.nlm.nih.gov/articles/PMC5850351); the papers themselves are blocked here, so I couldn't match each number to its page. -> "About 230" and "about 500".

## Cycle 86: seeing your own voice

Read as search summaries, not whole papers.

- **The mix-up is on teachers' lists:** ["pitch and loudness are the same"](https://www.cpp.edu/respect/resources/documents_1st/sound/gr1.sound_common_student_ideas.pdf) and [a school's own list](https://files.schudio.com/st-bede-s-catholic-academy/files/documents/curriculum/Sound-misconceptions.pdf). No numbers on how many students. -> The second task: louder without getting higher.
- **Seeing the pitch while singing helps some people.** [Beginners more than advanced singers](https://ses.library.usyd.edu.au/handle/2123/1526); in a study with [violin and voice](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.684693/pdf) only those who saw it live learned to hit the target; other studies found no difference. These are about singing, not about physics. -> It is a way to understand waves, not a singing course, and there is no score for the voice.
- **Phones as measuring tools:** [phyphox](https://ar5iv.labs.arxiv.org/html/1804.06239) and a [review of nearly 200 phone experiments](https://arxiv.org/pdf/2504.11363); a [university course](https://www.jyu.fi/sites/default/files/2023-06/Acoustic%20experiments_Student_English.pdf) uses it for sound. I found no study that measures how much is learned from the sound experiments.
- **Chrome Music Lab:** teachers use it [in lessons and for free play](https://midnightmusic.com.au/2018/09/50-lesson-ideas-for-the-chrome-music-lab/). It shows sound but sets no task. -> Four tasks, and an answer to what the student just did.
- **How the pitch is found:** after McLeod and Wyvill, "A smarter way to find pitch" (2005), described in [McLeod's thesis](https://www.cs.otago.ac.nz/graphics/Geoff/tartini/papers/Philip_McLeod_PhD.pdf). Written here from the idea, no code copied.
- **Coming back after days away** (looked at first, not built): [Todait](https://mwm.ai/apps/todait-adaptive-study-planner/6764323822) spreads what is left over the days left, as our plan does; [Shovel](https://apps.apple.com/us/app/id1467742357) says whether it still fits. Practising similar problems right after a mistake [helped on the next problem, but fewer finished](https://educationaldatamining.org/edm2026/proceedings/2026.EDM.poster-demo-papers.432/index.html).

## Cycle 87: what an Android web view can't do

Read as search summaries, not whole pages.

- **No voice:** `speechSynthesis` is [missing in the web view while the same page speaks in Chrome](https://community.xibo.org.uk/t/android-player-speechsynthesis-web-speech-api-unavailable-in-webview-chromium-138/38219); [Obsidian's users report the same](https://forum.obsidian.md/t/text-to-speech-broken-on-android-mobiles-tablets/113984). -> The phone's own voice through a plugin.
- **No listening:** Chromium [hides speech recognition there on purpose](https://issues.chromium.org/41172064), and the name [can exist without ever answering](https://groups.google.com/a/chromium.org/g/chromium-dev/c/PJaR6Iqd74o). -> The app replaces both names and doesn't trust that they exist.
- **Since Android 11** an app must [declare that it looks for voices and for speech recognition](https://developer.android.com/training/package-visibility/use-cases).
- **Files and printing** don't work there either ([files made in the page](https://proandroiddev.com/blob-downloads-not-working-in-android-web-view-heres-the-real-fix-243144a2a426), [printing](https://capawesome.io/docs/sdks/capacitor/printer/)). -> Already solved in cycle 9.
- **Ready-made plugins** exist ([voice](https://npmjs.com/package/@capacitor-community/text-to-speech), [listening](https://github.com/Cap-go/capacitor-speech-recognition)). -> Not used: two more packages, and the pages would need a second way of speaking.

## Cycle 88: podcasts for older students, and a topic for one

Read as search summaries, not whole papers.

- **Listening alone isn't enough.** In a 2025 study with students, [some kinds of notes went with better exam results, doing something else meanwhile with worse](https://scholarworks.iu.edu/dspace/items/17edc5cb-cc04-4c90-a4c7-f54a03e283b0). A course that [made podcasts active](https://scholarlypublications.universiteitleiden.nl/access/item%3A4107945/view) reports good experiences (one course). -> A question in the middle, cards at the end, as in all our episodes.
- **Starting with a person** makes dry material [feel closer](https://www.chronicle.com/article/what-podcasts-can-teach-us-about-teaching/). -> It opens with Felix's own result.
- **The complaint about NotebookLM's episodes** is that they are [polished and thin](https://maxread.substack.com/p/five-qualities-of-ai-apps). It now offers [a debate and a critique](https://www.androidcentral.com/apps-software/notebooklm-now-lets-audio-overview-ai-analyze-your-work-and-stage-a-debate). -> One idea, all the way down, with a host who objects.
- **The study in the episode:** 60 doctors and students at Harvard in 1978, [11 right, the most common answer 95 %](https://link.springer.com/article/10.3758/s13421-016-0658-z/fulltext.html); again in Boston, published in 2014: [14 of 61](https://www.sciencenews.org/blog/context/doctors-flunk-quiz-screening-test-math).
- **Counting people helps:** in a meta-analysis (McDowell and Jacobs, 2017), as [others report it](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6194348/), 24 % solved such tasks with counted people and 4 % with percentages. Three of four still failed. -> The hosts count slowly, hall by hall, and say each number.

## Cycle 89: can I believe this answer?

Read as search summaries, not whole papers.

- **Students want sources more than anything else from an AI tool.** In a survey of about 500 students [links to the original and lists of sources were the features that built most trust](https://about.proquest.com/es/blog/2026/students-dont-want-ai-to-think-for-them/) (the company sells such tools). Of 441 students at one university, [44 % felt confident using AI, but most insisted on checking what it says](https://www.timeshighereducation.com/campus/what-your-students-are-actually-doing-genai). Computer science students [asked for sources and signs of doubt](https://arxiv.org/html/2601.08697v1).
- **NotebookLM's most praised idea** is [the number that opens the passage](https://www.carleton.edu/its/blog/a-beginners-guide-to-notebooklm/). -> The same promise, on the lecture page itself, next to the transcript.
- **AI invents quotes, or changes a number or a "not" in a real one**; [code can look each one up](https://aijourn.com/a-citation-verification-framework-for-llms-in-sensitive-domains/). -> The app never shows the AI's copy, only the lecture's own text at that place.
- **A real quote doesn't always support the sentence it stands under** ([a study of medical answers](https://arxiv.org/abs/2605.28565v1)). -> The app says where the words are, not that the answer is right.
- **Speech and app stores:** sound that leaves the device [has to be declared in Google Play's data safety form](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en), even when nobody keeps it. -> In FOR-SHY, and the privacy page now explains it.

## Cycle 90: what to show after a wrong answer

Read as search summaries, not whole papers.

- **An explanation beats the bare answer** when the next question is a new one ([Butler, Godbole and Marsh](https://bpb-us-e2.wpmucdn.com/sites.wustl.edu/dist/8/805/files/2026/06/Butler-et-al.-2013-Explanation-feedback-is-better-than-correct-answer-feedback-for-promoting-transfer-of-learning.pdf)).
- **The source alone doesn't**: in one thesis, [showing only the passage was no better than the right answer](https://education.biu.ac.il/sites/education/files/shared/BornsteinArik%20.pdf); some students didn't find the answer in it. -> Explanation first, then a short passage, not the whole text.
- **Students like to see the course material again** after a quiz question ([Waterloo, 2019](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/smith2019.pdf)); liking isn't learning.
- **People go back to the lecture mostly while a question is open** ([Stanford, video quizzes](https://hci.stanford.edu/publications/paper.php?id=314)). -> We show the place only after the answer, so the student still has to remember first.
- **edX has "Rewatch this part"** for [quizzes inside videos](https://edx.readthedocs.io/projects/edx-partner-course-staff/en/latest/exercises_tools/in_video_quiz.html), set by hand by the teacher. -> Here code finds the place.
- **A review of Turbo AI** says a wrong answer there [shows only the right one until you ask in the chat](https://www.unite.ai/el/turbolearn-ai-review/).

## Cycle 91: why students get angry, and whose data it is

Read as search summaries, not whole pages.

- **Losing progress makes the angriest reviews** of learning apps, next to paywalls ([a company that analyses reviews](https://unstar.app/blog/education-learning-app-reviews-what-students-teachers-complain-about-2026)); [the same for flashcard apps](https://unstar.app/blog/quizlet-anki-brainscape-knowt-studysmarter-flashcard-study-apps-ranked-2026).
- **There is a small market of browser add-ons only to get cards out of Quizlet** ([one of them](https://addons.mozilla.org/firefox/addon/quizlet-export@lakesideapps/)), most of them into Anki. -> Our file has cards ready for Anki.
- **The law in the EU**: people may get what they gave an app in a [structured, common, machine-readable form](https://dataprotection.ie/en/individuals/know-your-rights/right-data-portability-article-20-gdpr), without harming [the rights of others](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-data-portability). -> `everything.json`, without what others wrote in groups. I'm not a lawyer.
- **The first minutes**: articles say new users leave when the first lesson comes late, but [a thesis found that a better start didn't make people stay longer](https://www.diva-portal.org/smash/get/diva2:1985428/FULLTEXT01.pdf). -> No new onboarding from this.

## Cycle 92: searches that find nothing, and empty pages

Read as search summaries, not whole pages.

- **Wrong keyboard**: eBay's researchers describe [searches in the wrong character set](https://aclanthology.org/D14-1068/) and that people leave after empty results. [Google has a patent](https://patents.google.com/patent/US8676824) for mapping the keys; [Yandex](https://yandex.com/support/search/en/troubleshooting/replace) corrects queries by itself and says so. A seller of search software says [3 to 8% of searches](https://spefix.com/en/blog/guides/zero-search-results) in such countries; that is advertising, not a study. -> Built, and the app says what it did.
- **"Nothing found" as a dead end**: Baymard found it on [about half of the shops](https://baymard.com/blog/no-results-page) it tested. -> Ours offers the tutor.
- **Empty pages**: guides agree on [one first action](https://carbondesignsystem.com/patterns/empty-states-pattern/) and on [showing what it will look like](https://smashingmagazine.com/2017/02/user-onboarding-empty-states-mobile-apps). -> The essay page.
- **Motion**: a [Duolingo designer](https://co.linkedin.com/in/felipe-quintero-a3487b167) names a purpose for every movement and getting to the point. Nothing new for us.
- What students wish for before exams: only shop pages and advice came up, no students. Not used.

## Cycle 93: what students get wrong about prices

Read as search summaries, not whole pages.

- **The classic mistake is to mix up a new price with new minds**: a price change moves you along the line, only other wishes or costs move the line ([Russ Roberts](https://russroberts.info/classroom-resources/common-mistakes-using-supply-and-demand/), [Albert](https://www.albert.io/blog/demand-ap-microeconomics-review/), [Lumen](https://courses.lumenlearning.com/wm-microeconomics/chapter/changes-in-supply-and-demand/)). -> The middle of the lesson, and a third of the game's rounds.
- **A surplus or a shortage is no reason for a line to move**, and axes get mixed up ([Fiveable](https://fiveable.me/ap-micro/key-terms/surplus)). -> Said in the instructions for the AI.
- **Tickets are often sold below the price that fits, on purpose** ([GAO 2018](https://www.gao.gov/products/gao-18-347), [GAO's summary](https://www.gao.gov/blog/what-you-should-know-about-event-ticketing)). -> The lesson's last question: who gets the seats, and is it fair?
- **Classes play markets with cards** and reach the balancing price by themselves ([EconPort](https://econport.gsu.edu/content/teaching/modules/DemandSupply.html), [a paper from Colorado](https://www.colorado.edu/economics/sites/default/files/attached-files/wp07-07.pdf)). -> People with a highest and a lowest price instead of abstract lines.

## Cycle 94: studying together

Read as search summaries, not whole pages.

- **Talking about a question helps even when nobody in the group knew the answer** ([Smith and others 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2689152), [a follow-up](https://pmc.ncbi.nlm.nih.gov/articles/PMC3046888)). -> "Fingers up!" is built around the talk.
- **First alone, then together**: that's the order in [peer instruction](https://www.lifescied.org/doi/10.1187/cbe.14-11-0198), and it works [with or without voting devices](https://www.lifescied.org/doi/10.1187/cbe.14-11-0198). -> Fingers instead of five phones.
- **Exams taken twice, alone and then in a group**: some studies find that more stays, [one finds it depends on timing](https://lifescied.org/doi/10.1187/cbe.17-07-0137), [one in maths finds no difference](https://link.springer.com/article/10.1007/s40753-020-00121-w). -> We promise nothing.
- **Why pairs help**: giving reasons, saying answers aloud, correcting each other; that pairs beat studying alone is thinly shown ([Imundo](https://escholarship.org/uc/item/5v01b98b)). [Recall itself is well supported](https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/retrievalpractice/). [A teacher's routine for partners](https://teachlikeachampion.org/blog/ben-katcher-exam-review-partner-retrieval-practice/).
- **Jigsaw** (everyone teaches a part): the famous large effect comes from [few studies, mostly in one country](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10436097/). -> Not built.
- **Rankings can discourage the weakest** ([overview of negative effects](https://arxiv.org/pdf/2305.08346), [paper on leaderboards](https://trepo.tuni.fi/bitstream/10024/130150/1/GaLA_Conf_2020_paper_leaderboard.pdf)). -> The group shows the best three and yourself, and how many were right instead of who was wrong.
- **Quizlet lets friends join by a link and shows results only to those who play** ([help page](https://help.quizlet.com/hc/en-ca/articles/48158602540685-Using-Study-with-friends)); [Tembo](https://apps.apple.com/us/app/tembo-learn-with-friends/id1479996976) is liked for playing with friends.
- **Party games on one phone**: [Heads Up!](https://mechanicsofmagic.com/?p=5035) works because the rules take seconds and nothing else is needed; [Jackbox](https://www.builtinchicago.org/articles/jackbox-games-design-party-pack) because the fun is between the people, not on the screen. Its novelty [wears off](https://www.gamezebo.com/reviews/heads-up-review/). -> Your own quizzes keep it fresh.

## Cycle 95: a full home screen

Read as search summaries, not whole pages.

- **Does more choice hurt?** The studies disagree: [50 experiments together show almost no effect](https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf); [later work names conditions](https://pmc.ncbi.nlm.nih.gov/articles/PMC11111947/) such as not knowing what you want. -> No reason to take tools away.
- **What you were doing belongs on top**: A+E moved "continue watching" further down and [clicks fell by 16 %](https://www.amplitude.com/blog/ae-networks-amplitude-viewer-engagement.md); Netflix [works out how likely you are to go on](https://www.slideshare.net/slideshow/balancing-discovery-and-continuation-in-recommendations/66179198) and places the row by that. -> The new first row.
- **People like to finish what they began**: [a meta-analysis from 2025](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html) finds that people tend to take up interrupted tasks again; that they remember them better is not confirmed.
- **Spotify's new home made people angry** because their own lists disappeared under suggestions ([forum](https://community.spotify.com/t5/Social-Random/Spotify-s-UI-Needs-a-Redesign-It-s-Cluttered-Messy-and/td-p/6690860), [Trusted Reviews](https://www.trustedreviews.com/opinion/the-spotify-redesign-is-a-mess-4312654)). -> Only the student's own things in the row.
- **Duolingo's one path** makes [the next step clear](https://blog.duolingo.com/new-duolingo-home-screen-design), but [people missed choosing](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655). -> Two suggestions, everything else still there.
- **Show the few common things first, the rest one step away** ([Nielsen Norman Group](https://nngroup.com/articles/progressive-disclosure/)). Ours do that already with tiles, chips and the tools sheet.
- What students say about too many features: only articles came up, no students ([one on Notion](https://uxplanet.org/why-i-stopped-using-notion-an-honest-ux-review-ebf03e268a01)).

## Cycle 96: why evolution is misunderstood, and sound in podcasts

Read as search summaries, not whole pages.

- **"Animals change because they need to"** is the most common wrong idea, also among adults; working understanding is ["the rare exception"](https://link.springer.com/article/10.1007/s12052-009-0128-1) (Gregory 2009). Students think of individuals that change, not of a group in which some have young. -> The game marks who was left, shows whose young is whose, and asks at the end whether a single moth changed.
- **Even 5- to 8-year-olds get it when told step by step**: a [picture book by Kelemen's group](https://www.bu.edu/articles/2017/teaching-natural-selection), one fact after the other, with animals that don't think like people; it still held three months later. -> No moth in our game has a face, wishes or a plan.
- **Hunting it yourself** is an old classroom idea ([NetLogo bug hunters](https://ccl.northwestern.edu/netlogo/models/BugHuntersCamouflageHubNet), [Scientific American's paper dots](https://www.scientificamerican.com/article/color-changing-dots-bring-science-home/)). I found no study of how much it teaches. -> That's why ours asks two questions about the wrong ideas instead of only letting children tap.
- **The peppered moth holds up**: Majerus watched 4,864 moths for six years, and [birds did take more of the dark ones](https://research.manchester.ac.uk/en/publications/selective-bird-predation-on-the-peppered-moth-the-last-experiment/) on clean trees. First black one near Manchester 1848, about 98 % by 1895 ([overview](https://en.wikipedia.org/wiki/Peppered_moth_evolution)).
- **Podcasts: Google added music, sound effects and up to ten voices** on 16 December 2026 ([TNW](https://thenextweb.com/news/google-gemini-notebook-immersive-audio-overviews-beta), [Digital Trends](https://digitaltrends.com/computing/gemini-notebooks-audio-overviews-are-getting-music-sound-effects-and-a-lot-more-personality)). Does it help learning? [Moreno and Mayer](https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf) found that extra music and sounds made people remember less; a [review of 58 studies](https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/) says the same about any interesting extra. -> No music under our hosts. If sound comes, then only where it is the thing explained (as in the lesson about the hum).
- **Where listeners leave**: [mostly in the first seconds and minutes](https://medium.com/@GluedToTheScreen/afterpod-listening-behaviors-f79bc78c4c3f). Our hook rule stays. The many percentages in marketing blogs have no source, so I don't use them.

## Cycle 97: antibiotic resistance and natural selection

Read as search summaries, not whole pages.

- **Three of four people believe their body becomes resistant** (76 % of 9,772 people in 12 countries), and 64 % that antibiotics help against colds and flu ([WHO, 2015](https://www.who.int/news/item/16-11-2015-who-multi-country-survey-reveals-widespread-public-misunderstanding-about-antibiotic-resistance)). -> The first line of our comparison, and "not for a cold".
- **The resistant ones were there before**: Esther and Joshua Lederberg, 1952, pressed velvet on a plate of bacteria and stamped it onto one with penicillin ([Berkeley](https://evolution.berkeley.edu/evolibrary/article/side_0_0/lederberg_01), [the paper](https://www.ncbi.nlm.nih.gov/pubmed/14927572)). -> A scene of its own, because it answers "how can you know?".
- **Most biology students at university explain it wrongly too**, and the wrong ideas go together with everyday thinking such as "they need to" ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5589435)). Texts that name the wrong idea and refute it are one way that was tried ([Pickett and others](https://par.nsf.gov/servlets/purl/10368016)). -> We say the wrong sentence and right after it what happens.
- **Learning it only with bacteria is risky**: in one school unit, no student could explain both resistance and natural selection in general afterwards (from the search results on [secondary-school teaching](https://informahealthcare.com/doi/full/10.1080/09500693.2018.1564084)). -> The moths come right after, with the same drawing.
- **Playing it helps**: ["Bacterial Survivor"](https://pmc.ncbi.nlm.nih.gov/articles/PMC6203629), a class game: before it 74 % and after it 91 % agreed that resistance is evolution (one class, no comparison group). [Computer labs](https://link.springer.com/article/10.1007%2Fs12052-009-0142-3) with 637 students also reduced wrong ideas. In [another comparison](https://link.springer.com/10.1186/s12052-017-0067-1), a real and a virtual game taught equally well. -> Lesson, then game.
- **"Always finish the course" is disputed**: [a BMJ article from 2017](https://www.phc.ox.ac.uk/news/has-the-antibiotic-course-had-its-day) says there's no evidence for it, and that taking them longer than needed is the bigger risk. -> We say "exactly as the doctor says".
- **Fleming warned of it in 1945**, in [his Nobel lecture](https://www.nobelprize.org/prizes/medicine/1945/fleming/lecture/). Not in the lesson: it would have needed another scene.

## Cycle 98: talking with an AI about maths

Read as search summaries, not whole pages.

- **Almost nobody notices a chatbot's mistake.** With errors planted on purpose, people reported about 15 % of them, although there was a reward for it; those who saw errors solved 25–30 % of the practice problems, the others 60–66 % ([Stevens Institute](https://www.stevens.edu/news/can-generative-chatbots-that-err-be-trusted-teachers), [press release](https://www.eurekalert.org/news-releases/1106876)). Beginners noticed least. -> The app has to notice.
- **Most children in years 3 to 5 did notice a robot's wrong answers** ([77 pupils](https://uhra.herts.ac.uk/handle/2299/28285)), the better the more maths they knew.
- **Models do worse when maths is spoken** ([Spoken-MQA](https://arxiv.org/abs/2505.15000v1)), and speech recognition garbles symbols; [VoxEval](https://arxiv.org/html/2501.04962v4) finds the same for answers that are spoken. -> Numbers are read in digits and in words.
- **Khan Academy gave its tutor a calculator** and later a second system that checks sums ([blog](https://blog.khanacademy.org/khanmigo-math-computation-and-tutoring-updates/)); it still slips when judging whether a student is right. -> We work out the student's sum before the AI answers.
- **An AI tutor beside human ones** was right in about 93 % of what it said about maths, and its feedback in about 89 % ([Cambridge](https://www.cambridge.org/sites/default/files/media/documents/AI-vs-Human-Tutor.pdf)).
- **Voice modes interrupt people who are thinking**: complaints about [ChatGPT](https://community.openai.com/t/feature-request-advanced-voice-mode-keeps-interrupting-me/962909?page=2) and [Gemini Live](https://dev.to/workalizer/reclaiming-your-thoughts-why-gemini-live-needs-hold-to-talk-back-for-true-productivity-1gim); a [Duke test](https://sites.duke.edu/ddmc/2026/04/22/be-quiet-chatgpt-will-not-shut-up/) blames waiting for silence only. -> Ours waits longer already, and a tap sends at once.

## Cycle 99: telling the time

Read as search summaries, not whole pages. The student: a seven-year-old, and every teenager under an exam-hall clock.

- **The two hands get mixed up most**, among [third graders](https://dergipark.org.tr/en/pub/iojpe/article/1111157) too. -> A mix-up gets its own answer.
- **The short hand is the harder one to place** ([48 pupils in grades 2 and 4](https://doaj.org/article/16a1253e5f7641f5ab63e32793a62273)); some children think it always stands exactly on a number, so 3:50 looks like 4-something ([Virginia's education department](https://www.doe.virginia.gov/home/showpublisheddocument/75251/639027637418530000), which suggests clocks with gears). -> Our hands always move together, and the part between the two numbers lights up.
- **Start with the short hand alone** ([Third Space Learning](https://thirdspacelearning.com/blog/how-to-teach-telling-time-ks1-ks2-activities/), [Irish curriculum](https://www.curriculumonline.ie/getattachment/0196c2d2-3b03-43e3-a457-9f8f03ba0318/PMC_SM_Strategies-and-tools-for-teaching-Time.pdf)); others start [with digital time](https://www.ncetm.org.uk/features/teaching-telling-the-time-a-non-standard-approach/). Advice from teachers, not studies. -> One hand first, and digital time always beside the words.
- **10:04 for 10:20**: the number itself is read as minutes ([Rhodes University](https://www.ru.ac.za/media/rhodesuniversity/content/sanc/documents/Teacher_Reading_Material_on_Analogue_ClockTime.pdf)). -> That is one of the answers to choose from.
- **England's order**: hour and half past in year 1, five minutes in year 2 ([NCETM](https://ncetm.org.uk/classroom-resources/cp-year-2-unit-11-time/)). -> The three levels.
- **Languages count from different hours**: "half past seven" is "half of the eighth" in Russian, like in German and Dutch ([Bock and others, 2003](https://www.mpi.nl/world/materials/publications/levelt/Bock_Minding_the_clock_2003.pdf)). -> Times are written per language, never translated word by word.
- **Older students struggle too**: British teachers swapped exam-hall clocks for digital ones ([CBS](https://www.cbsnews.com/news/u-k-schools-getting-rid-of-analog-clocks-because-teens-cannot-tell-time/), 2018). -> The game stands in every grade's list.
- No study found on whether linked hands teach better. That part is our own judgement.

## Cycle 100: the first two minutes of a stranger

Read as search summaries, not whole pages; most are guides by companies, so the numbers only point a direction.

- **A sign-up wall before anything is seen** is named again and again as a reason to leave ([Eleken](https://www.eleken.co/blog-posts/mobile-app-onboarding-best-practices), [VWO](https://vwo.com/blog/mobile-app-onboarding-guide/), [Appcues](https://www.appcues.com/blog/mobile-onboarding)). On our live site even the lessons that come with the app were behind it. -> They open without an account.
- **First win within two minutes, profile questions after it** ([about learning apps](https://dev.to/alichherawalla/how-edtech-companies-reduce-learner-attrition-with-mobile-58b6), [Buildfire](https://buildfire.com/app-onboarding/)); [Duolingo](https://medium.com/@kotarina832/building-effective-onboarding-experiences-lessons-from-duolingo-7aa2af536020) lets people start a lesson before they have an account. -> One tap from the first page to a lesson.
- About a quarter of the people come back on the second day, and fewer than one in ten after a week ([Userpilot](https://userpilot.com/blog/mobile-app-engagement/)). We don't measure ours.
- **What people hate in AI note takers**: a recording that is gone after long waiting ([Turbo AI reviews](https://justuseapp.com/en/app/6502794561/turbolearn-ai-note-taker/reviews)), failed uploads ([Coconote](https://tldv.io/blog/coconote-review/)). Ours keeps the recording on the device first (earlier cycles).
- Not found: a real experiment on trying first against signing up first in a learning app.

## Cycle 101: children and coins

Search summaries, mostly teaching material; the test data is from England.

- **Two ways to misjudge a coin** ([NFER, England's year 1](https://www.nfer.ac.uk/assessment-hub/how-do-i-help-pupils-understand-value-in-ks1-maths/)): 45% of the sampled pupils only looked at the number on it, 12% took the bigger coin for the more valuable one. Their advice: order coins by size and by value and see that it differs. -> "Who has more?" starts with a smaller coin that is worth more. In dollars, shekels and roubles there is such a pair among the usual coins.
- US lessons ask the same question ([US Mint](https://kids.usmint.gov/wordpress/wp-content/uploads/2021/08/Battle-of-the-Coins-Lesson-Plan.pdf)); a teacher says nickels and dimes confuse for this reason and starts from the coin worth most ([Edutopia](https://www.edutopia.org/money-classroom-store/)). -> The tip at the end of "Pay".
- **School teaches exact sums, but children really pay too much and get change** ([Education Week on Brenner's study](https://www.edweek.org/education/dollar-wise-penny-foolish/1989/09)). In a [study with a pretend shop](https://www.proquest.com/docview/305336421/abstract/ACCAD6AEB6E54F00PQ/1) (kindergarten to grade 4), change was easy only in pennies; for most it was the hard part. -> Its own part, by counting on from the price.
- Coins with their amounts hidden in the head are hard for some children ([Understood](https://understood.org/en/articles/counting-money-why-some-kids-struggle-with-it)); reviewers of [Jungle Coins](https://www.commonsensemedia.org/app-reviews/jungle-coins-learn-coin-math) wish for help with adding, and [Amazing Coin](https://www.commonsensemedia.org/app-reviews/amazing-coin) is criticised for confusing coin sizes. -> Real proportions, a clear number on each coin, and a running count after a miss.
- **Does it still matter without cash?** 8 and 9 year olds in Sweden (hardly any cash) and Austria understood money about equally well ([Finansinspektionen](https://fi.se/en/published/news/2021/children-can-understand-moneys-value-even-without-cash/)). -> We don't claim that coins are needed to understand money; here they are good for adding.

## Cycle 102: explaining money to a child

Search summaries, not full papers.

- **"First people swapped, then they invented money" is not a safe story.** The anthropologist Caroline Humphrey is quoted: no example of a pure barter economy has ever been described ([Graeber](https://theanarchistlibrary.org/library/david-graeber-on-the-invention-of-money)); [Selgin](https://www.cato.org/blog/myth-myth-barter.md) answers that missing evidence doesn't refute it. -> We only imagine such a market, and say that nobody knows for sure.
- **The puzzle itself is good**: three people, three goods, no two can swap is the classic model of why money is accepted (Kiyotaki and Wright), also played [in classrooms](https://economicsnetwork.ac.uk/iree/i2/hazlett.htm). -> Exactly this triangle, with one coin going around.
- **Children do it with their hands**: [One Fine Day](https://www.stlouisfed.org/~/media/Education/Lessons/pdf/One_Fine_Day.pdf?la=en) (kindergarten to grade 2, a chain of trades), [Building Block Barter](https://www.atlantafed.org/education/teach/lessons-and-activities/23-building-block-barter-lesson-for-third-to-fifth-graders) (swap first, then the same with money), [Potato](https://www.stlouisfed.org/~/media/Education/Lessons/pdf/Potato.pdf). -> The lesson ends with a game at home: three toys and a button.
- **What young children believe**: Berti and Bombi asked 3 to 8 year olds where money comes from ([overview](https://eta.bibl.u-szeged.hu/3827/1/3_Economic%20socialization%20%281%20week%29.pdf)); buying and selling are two separate things for them until about 10. -> The same coin is seen being paid and then used to buy, and "the bank gives it for free" is one of the three mistakes at the end.
- **Shells really were money** in many places in Africa and Asia, into the 20th century ([Penn Museum](https://www.penn.museum/sites/bulletin/2810), [The Collector](https://www.thecollector.com/cowrie-shells-global-currency/)). That trade was also tied to slavery, which is too much for this lesson; one for older students should say it.

## Cycle 103: written sums

Search summaries, not full papers.

- **Slips are systematic.** Brown and Burton's work on "bugs" in subtraction found small wrong rules that a child follows every time ([VanLehn](https://apps.dtic.mil/sti/pdfs/ADA169361.pdf), [Brown and VanLehn](https://www.taylorfrancis.com/chapters/edit/10.4324/9781003046585-9/towards-generative-theory-bugs-john-seely-brown-kurt-vanlehn)). Among them: the smaller digit from the larger, and borrowing past a zero ([a third-grade study](https://core.ac.uk/works/9171366)). I found no reliable percentages. -> Every place knows which digit each slip would write, and `waysTo` reads a whole wrong result.
- **Multiplying** ([University of Melbourne](https://extranet.education.unimelb.edu.au/SME/TNMY/Wholenumbers/multiply/errormul.html), teaching material): adding the carried number before multiplying is a wrong rule and not a slip of the pen; careless mistakes matter much less than a wrong rule used every time. -> "Multiply first, then add".
- **Long division**: the zero in the middle is left out, 412 ÷ 4 = 12 or 13 instead of 103 ([worksheet with this mistake](https://public-textbooks.pages.dev/grades/4/math/division/common-mistakes), [The Math Doctors](https://www.themathdoctors.org/?p=123)). A [graduate paper](https://scholarworks.uni.edu/grp/3211) counts 18% of the systematic errors as being about zero (method not checked). -> The third division always has one.
- **Place value** knowledge comes before good written sums ([study](https://par.nsf.gov/servlets/purl/10506169)). -> "Ten ones make one ten" is what the end of the game says.
- **Estimates** are often wrong by a whole place ([study](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.01644/pdf)). -> After each sum a rough check or the sum backwards.
- **Layouts differ**: Russia writes the result under the divisor ([University of Duisburg-Essen](https://www.uni-due.de/imperia/md/content/prodaz/s-r-russland.pdf)). Nothing reliable found for Israel and Arab countries.
- **Apps**: a maths teacher praises [Long Division](https://apps.apple.com/us/app/long-division/id341041204) for showing every step, for children who can't write well by hand, and wishes for bigger digits. -> Big boxes, large number keys.

## Cycle 104: debates, and music while studying

Search summaries, not full papers. The study on music itself was blocked here.

- **Music** ([Souza and Barbosa 2023](https://journalofcognition.org/articles/273)): students did memory, reading and arithmetic tasks in silence, with instrumental music and with songs. Songs hurt memory and reading (d about -0.3); instrumental music neither clearly hurt nor helped. -> The episode's facts.
- An older [meta-analysis](https://martin-vasilev.github.io/papers/background_music_distraction.pdf) finds the same: a small harm for reading, bigger with lyrics. Research on boring, simple tasks is [mixed](https://link.springer.com/article/10.1007/s00426-024-01963-8). -> Theo's "it gets me to sit down" is said as his own experience.
- **Voting before and after** is how [Intelligence Squared](https://www.wikipedia.org/wiki/IQ2) runs its debates; the organisers say many listeners move, and that people like to talk about their own change of mind ([PCMA](https://www.pcma.org/formal-debate-boosts-audience-engagement/), their own numbers). -> "Where do you stand?" before and after.
- **Dialogue or monologue**: watching two people talk teaches more in some studies, mostly when students watch together and are active ([Chi and others](https://education.asu.edu/sites/default/files/lcl/why_students_learn_more_from_dialogue.pdf)). -> The listener gets something to do.
- **Arguing to understand** works better than arguing to win ([Asterhan and Babichenko](https://scholars.huji.ac.il/sites/default/files/christaasterhan/files/asterhanbabichenko_jep_inpress_preproofed_0.pdf)). -> No winner; both hosts give something up, and you see the other side's best point.
- **NotebookLM** has a debate format with two hosts who take opposite positions ([Google](https://support.google.com/notebooklm/answer/16212820)); a reviewer found it a little long ([CNET on AOL](https://www.aol.com/news/notebooklms-audio-overviews-ai-voices-214600725.html)). In what I read, the listener has no side of their own there.

## Cycle 105: finding things in an app with many things

Search summaries, not full papers.

- People use [a small part](https://www.nngroup.com/articles/stagnating-expertise/) of what a program can do, even after years, and miss what lies just beside their task. Starting with [few functions](https://www.nngroup.com/articles/training-wheels-user-interface/) helped them later with the rest, but the way to the rest must be [visible](https://nngroup.com/articles/progressive-disclosure/). -> Four in front, all others on the same page.
- Choice motivates ([Patall and others](https://pubmed.ncbi.nlm.nih.gov/18298272/), 41 studies); a second-hand summary says the effect levels off at about five. I couldn't check that number. -> Four.
- What students complain about: [Quizlet](https://ca.trustpilot.com/review/www.quizlet.com?page=4) reviews name "too many options" beside ads and paywalls; an [Anki](https://forums.ankiweb.net/t/to-me-this-app-is-a-fail/17042) user searched up to 45 minutes for one function.
- [Spotify](https://community.spotify.com/t5/Your-Library/Bring-back-quot-Recently-Played-quot-please/td-p/4923697) users ask for "Recently played" back whenever it moves, and others complain when it is all they see. -> The last one and new ones side by side, always in the same place.
- Cards or lists: in a [test with shop pages](https://www.realeye.io/blog/post/list-vs-grid-which-product-layout-drives-more-sales-on-smartphones/) lists drew more attention to text and grids to pictures. -> Big cards in front, rows for the rest.
- Children: names beside pictures help at [different ages](https://www.usertesting.com/blog/ux-for-kids), and children scroll when they can see that something follows ([Nielsen Norman](https://nngroup.com/articles/childrens-websites-usability-issues)).

## Cycle 106: being wrong in front of others

Search summaries, not full papers.

- The more anonymous the way to answer, the more students take part ([University of Sydney](https://doi.org/10.14742/ajet.1286)); shy students and those afraid of a wrong answer prefer it most ([summary](https://www.socialsciencespace.com/2013/05/does-anonymity-increase-class-participation/)). With raised hands people follow the majority ([Harvard](https://scholarworks.iu.edu/journals/index.php/josotl/article/view/22068)). That it also improves learning is less clear. -> Only numbers, never who.
- A live leaderboard: 75% found the competition motivating and 24% found the board stressful in one [small survey](https://files.cdha.ca/profession/journal/2841.pdf). -> Our board already shows only the top and yourself.
- The UK [Children's code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/faqs-on-the-15-standards-of-the-children-s-code/): a child's data is visible to other users only if the child chooses so. Nothing found on wrong answers in groups in particular.
- Supabase: access rules work on [rows, not columns](https://supabase.com/docs/guides/database/postgres/row-level-security), so a hidden column needs a function, closed to `public` and with a fixed `search_path`. -> `group_daily_today`.

## Cycle 107: word problems

Search summaries, not full papers.

- Teaching by signal words ("more" = plus) [has no evidence behind it](https://irrc.education.uiowa.edu/node/2496) and stops working when problems get harder. Sorting stories by what happens in them ([schemas](https://www.apa.org/monitor/apr07/schema)) does better. -> No signal words, in the game and in the tutor.
- When the word points the wrong way, even [university students](https://link.springer.com/doi/10.1007/s10649-015-9596-0) turn the sum around in 13% of cases, against under 1% otherwise. Third graders [do too](https://journals.sagepub.com/doi/10.1177/07319487251322473). -> Half of the stories are like that.
- 75 fifth graders ([2022](https://link.springer.com/article/10.1007/s10649-022-10150-8)): who drew bars solved more, most of all where the word misleads, and there it mattered that the drawing was right. No randomised comparison. -> The picture is the question.
- [Stories without numbers](https://pmc.ncbi.nlm.nih.gov/articles/PMC6635520): people who first explained problems whose numbers were removed did better later. Teachers say children otherwise [grab numbers and start](https://edweek.org/teaching-learning/why-word-problems-are-such-a-struggle-for-students-and-what-teachers-can-do/2023/05). -> Numbers are hidden at first.
- "Compare" is probably [the trickiest](https://teachers.yale.edu/curriculum/units/2017/5/3/6) kind of plus and minus story. -> It has its own part.
- Children stop making sense of school stories because those are [all alike](https://link.springer.com/10.1007/s11858-020-01215-0). -> Two different stories for each kind; more would be better.
- [Thinking Blocks](https://www.commonsensemedia.org/website-reviews/thinking-blocks) lets children build and label the bars; a teacher likes the clear steps. Photomath [solves some](https://support.google.com/photomath/answer/14334648?hl=en) word problems, but only gives the way, not the understanding.

## Cycle 108: showing how much of what

Search summaries, not full papers.

- Bar models for ratios and percentages: teachers [recommend them](https://www.ncetm.org.uk/classroom-resources/ca-the-bar-model) because they show what belongs to what. The studies are thin: [one small set of interviews](https://scholarworks.boisestate.edu/td/1584) with middle schoolers found that bars help to see "times as many". No big trial about percentages found. -> Worth having, no promises.
- Sixth graders who drew [how things relate](https://www.frontiersin.org/articles/10.3389/feduc.2022.962067/full) did better than those who drew what things look like. -> No jacket in the picture, only its price.
- Students learned more when they [saw a drawing being made](https://alexandria.ucsb.edu/lib/ark:/48907/f37d2sbv) while it was explained than from the finished one (college students, not children). -> The strip is cut while the voice says so.
- Wrong solutions to look at: [helped in one study](https://www.cs.cmu.edu/~bmclaren/projects/AdaptErrEx/teachers/index.html), [not in another](https://cognitivesciencesociety.org/cogsci20/papers/0553/index.html). -> The usual mistake is an answer the student can choose, with its reason, not a scene of its own.
- Second graders got better at ["more" and "less" stories](https://pmc.ncbi.nlm.nih.gov/articles/PMC3288282) through understanding those words. -> "Percent of what?" is the one sentence of this lesson.
- [Numberblocks](https://www.booktrust.org.uk/news-and-features/features/2021/september/numberblocks-and-alphablocks-creator-joe-elliott-on-how-to-make-early-learning-magical-and-joyful/): its characters don't do maths, they are the maths. -> The strip is the price.
- Parents [recognise the bars but don't see](https://www.thethinkacademy.com/blog/edubriefs-math-what-is-a-tape-diagram-in-math/) how they lead to the sum. -> The sum comes right after the strips.
- A list of good maths channels praises one because its teacher explains [clearly and slowly](https://imaginationsoup.net/steam-youtube-channels-for-elementary-kids/comment-page-1/). -> One cut per sentence.

## Cycle 109: coding without typing

Search summaries, not full papers.

- Putting given lines in order teaches undergraduates about as much as writing the code, in less time, unless the solution is an unusual one ([thesis](https://deepblue.lib.umich.edu/handle/2027.42/174559), [Hou and others 2022](https://web.eecs.umich.edu/~xwanghci/papers/ICER22.pdf), [2023](https://par.nsf.gov/servlets/purl/10510497)). -> Only the most usual way to write each program.
- It [suits phones](https://core.ac.uk/download/237503305.pdf). Students [found it useful](https://www.wikipedia.org/wiki/Parsons_problems), but few studies were repeated, and advanced students gain more from [finding wrong lines](https://core.ac.uk/download/212409703.pdf). -> Made for beginners; the others have "Find the mistake" in `/tutor/code`.
- Being told by running the program leads to [more programs that run](https://aaltodoc.aalto.fi/items/98959372-1253-4416-955f-f6d0cb115ee2) than having wrong lines marked, but takes more steps, and some students go in circles ([Helminen and others 2013](https://dblp.uni-trier.de/rec/conf/latice/HelminenIKA13.html)). -> It runs, says what is different, and from the second miss offers to put one line right.
- People say coding apps teach them ["to complete lessons, not to code"](https://dev.to/xmadmaxdx/why-i-stopped-using-mimo-and-built-my-own-python-app-5dld). Others complain about [things nobody explained](https://www.producthunt.com/posts/sololearn-2/reviews). -> Whole small programs that do something, not gaps in a line.
- The usual trap: the start value stands [inside the loop](https://runestone.academy/ns/books/published/fopp/Iteration/TheAccumulatorPattern.html), so only the last round counts. -> That order runs here, and "Watch it run" shows it.
- [Human Resource Machine](https://www.macworld.com/article/3098384/human-resource-machine-can-teach-you-coding-whether-you-realize-it-or-not.html): people love watching their own program at work; [sudden jumps](https://www.superjumpmagazine.com/integrating-learning-with-gameplay-human-resource-machine/) lose beginners. -> Four parts, each from three or so lines upwards.
- From Scratch to Python, [typing and syntax errors](https://www.computingatschool.org.uk/news-blogs/2023/february/moving-pupils-from-scratch-to-python) frustrate pupils most. -> Nothing to type.
- What can be dragged must also work with [single taps](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements). -> No dragging at all.

## Cycle 110: seeing your own progress

Search summaries, not full papers.

- Students at a distance university liked [comparison with others least](https://educationaltechnologyjournal.springeropen.com/track/pdf/10.1186/s41239-021-00284-9) of everything on a progress page, and advice on what to study most. One [2023 study](https://doaj.org/article/0f3abfa887ee483eabb898a1c6670035) made comparison work with carefully chosen peers. -> Only the student's own past.
- Comparing with others [moves people's opinion of themselves far more](https://www.rug.nl/staff/n.van.yperen/van-yperen-leander-2014.pdf) than comparing with their own past. Teachers who prefer the second have students who [think better of themselves](https://link.springer.com/content/pdf/10.1007/s11218-023-09808-9.pdf). -> The own past has to be shown clearly, or nobody notices it.
- 138 experiments: people who [check their progress](https://eprints.whiterose.ac.uk/id/eprint/87431/) reach their goals more often, more so when it is written down. -> The old answer, with its day.
- Students take [effort for a sign of learning badly](https://www.msrlab.pitt.edu/wp-content/uploads/2021/08/Kirk-Johnson-et-al-2019_Perceiving-effort-as-poor-learning.pdf) and expect to [remember later what they remember now](https://web.williams.edu/Psychology/Faculty/Kornell/Publications/Kornell.Bjork.2009.pdf). -> Proof instead of a feeling: wrong then, right on two different days since.
- Anki users like the [calendar of coloured days](https://community.wanikani.com/t/review-heatmap-script/). -> Not built: a calendar shows the empty days too, and we don't want pressure.
- Khan Academy: parents and teachers complain that [minutes don't add up](https://support.khanacademy.org/hc/es/community/posts/4403493639821/comments/4405030569997), and minutes [say nothing about mastery](https://support.khanacademy.org/hc/bg/community/posts/360074738332/comments/360013848271). -> No new minutes anywhere.
- Spotify Wrapped works because people [enjoy recognising themselves](https://www.wlrn.org/2023-12-08/why-your-brain-finds-spotify-wrapped-so-irresistible) and being surprised. -> Your own words from back then are both.
- Gentler Streak is praised for [rest days without guilt](https://www.techradar.com/au/computing/websites-apps/this-fitness-app-shows-apple-a-better-way-to-track-my-workouts). -> Fits what we have: questions rest here too.

## Cycle 111: paying later

Search summaries, not full papers.

- A large American shop: customers who began [paying in parts](https://www.eurekalert.org/news-releases/1072617) bought more often and spent more each time, for all 26 weeks of the study. "Four times 15" is felt as less than "60" ([paper](https://eprints.whiterose.ac.uk/216782/13/maesen-ang-2024-express-buy-now-pay-later-impact-of-installment-payments-on-customer-purchases.pdf)). -> The turning point of the episode, as a question to the listener.
- Only [38% of Gen Z](https://lendingtree.com/personal/buy-now-pay-later-survey) in one survey called it debt. In Britain [34% of the 18 to 24-year-olds](https://www.pymnts.com/buy-now-pay-later/2024/report-25-of-uk-bnpl-users-hit-with-late-fees/) had paid a late fee; other surveys give very different numbers. -> Only the first is said, as "one American survey".
- New Zealand: young people [with financial lessons](https://openrepository.aut.ac.nz/bitstreams/4990e90b-51f3-4538-9486-ea1f11f109c6/download) recognised it as debt less often than others. -> The word "debt" gets its own chapter.
- Lessons about money [work a little](https://papers.ssrn.com/abstract%3D3584941), least of all for [borrowing](https://documents1.worldbank.org/curated/en/144551502300810101/pdf/WPS8161.pdf), and better when somebody is about to decide. -> One habit to take away (write down every plan, with the sum), not a course.
- People [underestimate how debts grow](https://personal.lse.ac.uk/levymr/papers/LevyTasoff.pdf) and how long paying back takes. -> A subject for a later lesson with a graph.
- Planet Money reaches people who don't like economics with [humour and everyday things](https://www.stlouisfed.org/education/teach-economics-podcast-series/how-storytelling-can-demystify-economics-vanek-smith). -> Headphones, a sofa and a sandwich.
- Interest is [forbidden in Islam](https://www.wikipedia.com/wiki/Riba), and [some Muslim students struggle](https://www.cmi.no/publications/9574-between-morality-and-reality-muslim-students-dilemma-regarding-interest-based-loans-in-norway) with loans. -> The episode explains interest and recommends none.

## Cycle 112: focus timers and breaks

Search summaries, not full papers.

- Fixed breaks or your own? [87 students](https://pubmed.ncbi.nlm.nih.gov/36859717/): with fixed breaks they were in a better mood and did about the same in less time. [94 students, 2025](https://cris.maastrichtuniversity.nl/en/publications/investigating-the-effectiveness-of-self-regulated-pomodoro-and-fl/): with Pomodoro they tired faster, and the results were the same. -> No winner, so both: 25, 50, or until I say stop.
- The usual complaint about Pomodoro: [the bell rings just as it goes well](https://zapier.com/blog/flowtime-technique/). (Mostly written by people who sell timers.) -> "5 more minutes".
- [A "ready to resume" plan](https://www.washington.edu/news/2018/01/16/task-interrupted-a-plan-for-returning-helps-you-move-on/): under a minute to write where you stopped and what comes next; the mind lets go of the task. Whether going back is easier wasn't tested. -> "What will you start with after the break?"
- A break [with the phone](https://www.rutgers.edu/news/need-mental-break-avoid-your-cell-phone-rutgers-researchers-say) helped no more than no break: 19% slower and 22% fewer puzzles solved than after other breaks. -> The one line of advice in the break.
- [Goals for tasks](https://www.nber.org/papers/w23638.pdf) (how many practice exams) were tried with almost 4,000 students. -> "What will you do?" asks for a thing, not for minutes.
- More than half of the students in [a thesis](https://dspace.library.uvic.ca/bitstreams/afea8f40-1df9-4be3-a802-216f04848d25/download) guessed wrong how long their goals take. -> The app doesn't ask for a guess.
- [Forest](https://apps.apple.com/us/app/id866450515): loved because it keeps people off the phone; the tree dies when you leave. -> Not for us: nothing dies here.
- [Studying beside somebody](https://www.npr.org/2024/07/25/nx-s1-4860330/come-study-with-me-how-virtual-buddy-might-help-you-get-things-done), even on video, is popular; no measured effect found. -> An idea for groups.
- A clock that can be seen [made 44 children less nervous](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12731990/), not more. -> The time stays visible.

## Cycle 113: taking notes when a machine takes notes too

Search summaries, not full papers.

- [30 people, three kinds of AI help](https://arxiv.org/abs/2509.03392) while watching lectures: the more the AI wrote, the less they thought along. They still liked the full help best. -> The student writes too; the AI works it in afterwards.
- [Schools in England](https://www.microsoft.com/en-us/research/?p=1143413): taking notes helped understanding and memory after days; a chat AI alone was liked more and helped less. -> Same.
- Students write down [about a third](https://cehs.unl.edu/images/cehs/soar/articles/Note%20This.%20How%20to%20Improve%20Student%20Note%20Taking.pdf) of the important ideas, and miss details more than main points. -> The transcript catches the details; a note only has to say what the student thought.
- Reviewing [the teacher's notes and one's own](https://researchonline.lse.ac.uk/id/eprint/77034/1/LSE%20International%20Development%20%E2%80%93%20The%20Great%20Lecture%20Notes%20Debate%20%E2%80%93%20The%20Educational%20Research.pdf) went best. -> Both stand together.
- [Working over notes in a pause](https://link.springer.com/doi/10.1007/s11251-016-9370-4) of the lecture beat doing it afterwards. -> Notes can be written while recording is paused.
- By hand or typed: [two](https://link.springer.com/content/pdf/10.1007%2Fs10648-019-09468-2.pdf) [repeats](https://www.psychologicalscience.org/news/releases/no-benefit-handwriting-notes.html) of the famous study found no clear winner. -> We don't tell students to write by hand.
- [Granola](https://www.granola.ai/blog/what-is-an-ai-notepad): rough notes tell the AI what matters, and own words look different from the AI's. -> Own notes are bold, the teacher's words grey.
- Sound tied to notes is [asked for again and again](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes/suggestions/6481557-audio-recording-that-syncs-with-handwritten-notes?page=17) at Goodnotes, and a reason to pick Notability. -> A note plays its moment.

## Cycle 114: why debts surprise people

Search summaries, not full papers.

- Growth told as [a doubling time is misjudged much less](https://link.springer.com/article/10.1007/s00591-021-00306-7) than growth told in percent (students in Switzerland). -> The lesson asks "when has it doubled?", and shows three doublings, equally far apart.
- [A short lesson helps](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1125810) against misjudging such curves; people with more maths gained more. -> Two years are added up by hand before the curve appears.
- Two typical mistakes of learners in [a South African study](https://pythagoras.org.za/index.php/pythagoras/article/view/238/355): going on in a straight line, and undoing a percentage by the same percentage. -> The straight line is drawn next to the curve. The second one is in the lesson about percentages.
- [86 undergraduates](https://web.education.wisc.edu/pmatthews/wp-content/uploads/sites/35/2012/11/Using-Online-Compound.pdf) learned less from an ordinary graph of compound interest than from a text. -> The graph doesn't come alone: strips and sums first.
- [15-year-olds](https://www.oecd.org/en/publications/2024/06/pisa-2022-results-volume-iv_125a58b3/full-report/component-9.html): one in four says they learned what compound interest is and still know it. -> Worth a lesson.
- Warnings on card bills about paying the minimum [hardly change what people do](https://phys.org/news/2014-06-minimum-payment-nudge-credit-card.pdf). -> We show why instead: twenty comes, twenty goes.
- The tablet AO 6770 ([Louvre](https://collections.louvre.fr/en/ark:/53355/cl010167452), [Lewin's paper](https://www.cambridge.org/core/product/799CB1D40CDD46F3010767BFC60F24DB/core-reader)): about 2000 to 1700 BC, asks when a loan has doubled; the rate isn't written, 20% was usual.
- [A lesson from Nottingham](https://map.mathshell.org/lessons.php?taskid=683) lets pupils match simple and compound interest to lines and curves. -> Same idea, but the student finds the moment.

## Cycle 115: can I do it alone?

Search summaries, not full papers.

- [26,811 Chinese pupils](https://www.aljazeera.com/economy/2026/9/2/faster-homework-poor-exam-results-what-ai-is-doing-to-students-learning) (working paper, not an experiment): with AI better homework, but worse exams within months. The loss was in those who let it do the work. -> After the help, a moment without it.
- [Questions that need a written answer](https://pmc.ncbi.nlm.nih.gov/articles/PMC6288371) still helped weeks later in a lecture course; multiple choice didn't. -> The three questions are mostly typed.
- [Less similar pairs](https://journals.sagepub.com/doi/full/10.1177/0735633118822103) of example and exercise led to more learning in a tutoring system. -> The later questions look different but need the same idea.
- [Learners stick to the surface](https://reasoninglab.psych.ucla.edu/wp-content/uploads/sites/273/2021/04/Bassok_Holyoak1.1989.pdf): the same structure in another subject is rarely noticed. -> Not too far away either: same kind of task first.
- [Practice spread over later quizzes](https://link.springer.com/content/pdf/10.1007/s10648-022-09677-2.pdf) in a calculus course looked worse at first and lasted longer. -> Misses come back in Weak spots; "open this chat again in a few days".
- [Edutopia on ChatGPT's study mode](https://www.edutopia.org/article/putting-chatgpts-study-mode-through-its-paces/): it didn't move on to harder questions unless asked. [Tom's Guide](https://www.tomsguide.com/ai/i-put-chatgpt-study-mode-to-the-test-with-7-prompts-heres-my-grade) had to ask for a round with the wrong ones. -> A button, not something you have to think of.
- [Gemini's guided learning](https://www.androidauthority.com/gemini-guided-learning-hands-on-3597246) goes on until the topic is covered; I found no part in it that takes the help away.
- [AI-written quiz questions](https://arxiv.org/pdf/2505.06591) are often fine, but rarely fit what this student just did. -> Written from the chat, and checked by code against it.
- Not found: a study of exactly this (a tutor chat, a guess, then questions alone). It is our own conclusion from the ones above.
