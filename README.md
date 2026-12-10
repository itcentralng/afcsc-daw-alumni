# Alumni — AFCSC Jaji

Hall of Fame kiosk screen for the Department of Air Warfare, featuring the
Senior Course alumni roll grouped by cohort and a global alumni directory.

## Run
- `run.bat` — Edge kiosk, fullscreen.
- `prepare.bat` — once, puts a shortcut on the Desktop.
- No server, no build, no network. `index.html` also opens in a tab.
- Backgrounds and portraits load on demand; screen changes use lightweight gold
  curtain wipes for smoother playback on lower-powered display computers.

## Structure
1. **Courses** — choose the Senior or Junior Course.
2. **Cohort book** — one cohort spread is shown at a time, ordered by course
   number. Alumni cards stack in large single columns on
   each leaf; larger cohorts continue across multiple spreads. Turn pages with
   the arrows or jump from the horizontal cohort rail; a metallic gold leaf
   flips across the spread.
3. **Alumni directory** — search names across all courses in a dedicated view.
   The on-screen keyboard and search field share one panel beside a darker,
   vertical results list; each result identifies the alumnus’s course and cohort.
4. **Profile** — rank insignia, name, cohort, branch or trade, service number,
   and service.

## Data
`data/alumni.js` — the alumni dataset. Cohort labels are the grouping source; the
app does not infer calendar years. Cohorts carry the tag of their era:
- Senior Course: SOSC 1–11, CSC 12–25, SC 26 onward.
- Junior Course: JCSC 1/79–1/85 and AFJSC 1/86–2/86 (intake/year), JD 23–51,
  JC 52 onward.

Intake/year cohorts are listed first, in date order; numbered cohorts follow by
number. `data/best-students.js` is keyed by the same cohort labels. Every profile renders without a photograph:
the rank insignia stands in for the portrait, and a typographic plate is used
where no insignia was supplied.

## Dev flags
`?snap=sc | jc | search | detail | kb` freezes a state for review.
