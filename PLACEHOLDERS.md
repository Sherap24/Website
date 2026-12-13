# Placeholders to replace before launch

Items marked `placeholder: true` in `src/content/projects.ts` render as stand-ins. Replace the value and delete the flag.

| File | Project / field | What to fill |
|---|---|---|
| src/content/projects.ts | basketball-all-net-ai → metrics "Make/miss precision & recall" | Precision and recall from a hand-labelled, session-split evaluation set |
| src/content/projects.ts | basketball-all-net-ai → metrics "Uncertain rate" | Share of shots reported `uncertain` on that set |
| src/content/projects.ts | jutsunami → metrics "Live precision / recall / F1" | Per-class results from `jutsunami-evaluate` on participant-separated webcam sessions |
| src/content/projects.ts | jutsunami → metrics "Interactive frame rate" | Measured FPS and the reference machine |
| src/content/projects.ts | whos-that → metrics "Operating-point error rates" | FAR/FRR at the shipped threshold on known vs. unknown photos |

## Facts to confirm (owner)

- GitHub repos assumed at https://github.com/Sherap24/{basketball-all-net-ai,jutsunami,whos-that,winning-xi,quickquant}. Fix `repo` fields if names differ.
- ADHD poster: mentor/collaborator roles for Haifeng Wang and Lir-Wan Fan are inferred from author order; the poster lists no explicit roles.
- Construction poster year (2026) and mentor roles (Rizwan Farooqui, Abid Hassan) inferred; confirm.
- Who's That? role split with Piyush Chaudhary, year (2025) and "13 offline tests" (counted test functions) should be confirmed.
- Winning XI / QuickQuant: years and tech tags (FAISS, spaCy, calibration) come from the résumé skills list, not project docs.
- Jutsunami / Basketball All Net AI listed as sole developer.
- CV bullets (92% triage accuracy, 65% throughput, etc.) are copied from public/resume.pdf; the ADHD poster itself reports only preliminary group differences.
