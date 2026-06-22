## Codeforces Training Tracker

### Business Requirements

* Build a web app that analyzes a user's Codeforces account.
* User enters a Codeforces handle.
* App fetches public Codeforces data.
* App detects:

  * Weak topics
  * Strong topics
  * Rating comfort zone
  * Failed problem patterns
  * Topics the user avoids
* App recommends unsolved problems to improve weak areas.
* App allows the user to enter a goal and timeframe.
* App generates a custom training plan for that goal.
* Final product should feel like a personal competitive programming coach.

### Core Features

* Codeforces handle search.
* User profile dashboard:

  * Current rating
  * Max rating
  * Rank
  * Total solved problems
  * Recent submissions
* Weakness analysis:

  * Topic-wise solved count
  * Topic-wise failed count
  * Acceptance rate by topic
  * Weak rating ranges
* Problem recommendations:

  * Unsolved problems only
  * Problems matched to weak tags
  * Problems near user level
  * Warm-up, practice, and stretch buckets
* Goal planner:

  * User enters goal
  * User enters timeframe
  * User enters daily available time
  * App creates a custom roadmap
  * App recommends problems for that goal

### Tech Stack

* Next.js
* TypeScript
* Tailwind CSS
* Codeforces public API
* Local storage for saved goals, checklists, and bookmarked problems

### Codeforces API Endpoints

Use only public Codeforces API endpoints:

* `user.info`
* `user.rating`
* `user.status`
* `problemset.problems`

Base URL:

```txt
https://codeforces.com/api
```

No API key is needed.

### Suggested Folder Structure

```txt
/app
  /page.tsx
  /dashboard/[handle]/page.tsx
  /goals/page.tsx

/components
  ProfileCard.tsx
  WeakTopics.tsx
  StrongTopics.tsx
  ProblemTable.tsx
  GoalForm.tsx
  GoalPlan.tsx

/lib
  codeforces.ts
  analysis.ts
  recommendations.ts
  goalPlanner.ts
  storage.ts

/types
  codeforces.ts
  analysis.ts
  goals.ts
```

### Analysis Logic

* Analyze latest 1000 submissions first.
* Count solved problems by tag.
* Count failed submissions by tag.
* Calculate acceptance rate by tag.
* Detect weak tags using:

  * High failed count
  * Low acceptance rate
  * Low solved count
  * Important topic avoided
* Detect strong tags using:

  * High solved count
  * Good acceptance rate
  * Consistent success
* Detect rating comfort zone using solved problem ratings.
* Do not overcomplicate the algorithm.
* Keep every weakness explanation simple and explainable.

### Important Topics

Track these tags carefully:

* implementation
* math
* greedy
* dp
* graphs
* trees
* binary search
* brute force
* constructive algorithms
* number theory
* combinatorics
* data structures
* dfs and similar
* shortest paths
* strings
* bitmasks
* two pointers
* sortings

### Problem Recommendation Rules

* Recommend only unsolved problems.
* Prefer problems with ratings.
* Prefer problems matching weak tags.
* Avoid problems far above user level.
* Avoid too many problems from the same contest.
* Include three buckets:

  * Warm-up: user rating -300 to -100
  * Practice: user rating -100 to +100
  * Stretch: user rating +100 to +300
* For unrated users:

  * Warm-up: 800–900
  * Practice: 1000–1100
  * Stretch: 1200–1300
* Each recommended problem should include:

  * Name
  * Contest ID
  * Index
  * Rating
  * Tags
  * Codeforces link
  * Reason for recommendation

### Goal Planner Requirements

* User can enter:

  * Goal text
  * Target rating, optional
  * Target topic, optional
  * Timeframe
  * Daily available practice time
  * Intensity: easy, balanced, aggressive
* Goal examples:

  * Reach Specialist
  * Reach Expert
  * Improve DP
  * Improve graphs
  * Solve 100 problems in 30 days
  * Prepare for ICPC
  * Become comfortable with 1200-rated problems
* App generates:

  * Goal summary
  * Reality check
  * Weekly roadmap
  * Daily practice template
  * Recommended problem list
  * Milestones
  * Revision days
  * Contest practice days

### Goal Planner Logic

* Detect goal type:

  * Rating goal
  * Topic goal
  * Problem count goal
  * Contest preparation goal
  * Custom goal
* Use current rating and solved problem history.
* Use weak tags to shape the plan.
* Increase difficulty gradually.
* Include easier problems first.
* Add stretch problems later.
* Add virtual contests for rating or ICPC goals.
* Add upsolving and revision days.
* Warn the user if the goal is unrealistic.
* Never guarantee rating improvement.

### Timeframe Rules

* 7 days:

  * Short sprint
  * 1–2 topics
  * 10–20 problems
  * Maximum 1 contest
* 30 days:

  * 4-week plan
  * 3–5 topics
  * 30–60 problems
  * Weekly virtual contest
* 60–90 days:

  * Structured roadmap
  * Foundations + growth + stretch
  * 75–150 problems
  * Regular contests and revision
* 6 months:

  * Serious CP roadmap
  * Full topic coverage
  * Contests, upsolving, revision, milestones

### UI Requirements

* Clean dashboard design.
* Serious training-tool feel.
* Responsive on mobile and desktop.
* Use cards, tables, badges, and progress indicators.
* Show loading states.
* Show useful errors.
* Add copy plan button.
* Add save plan button.
* Allow users to mark problems as completed.
* Allow users to bookmark problems.


### Local Storage

Save:

* Last searched handle
* Active goal
* Generated plan
* Completed daily tasks
* Completed recommended problems
* Bookmarked problems

MVP only needs one active goal.

### Error Handling

* Invalid handle:

  * Show “Codeforces handle not found.”
* API failure:

  * Show “Could not fetch Codeforces data. Try again later.”
* No submissions:

  * Show “Not enough submissions to analyze weaknesses yet.”
* No rating:

  * Treat user as unrated.
  * Recommend 800–1300 rated problems.
* Missing problem ratings:

  * Do not crash.
  * Skip or mark as unrated.

### Coding Standards

* Use clean TypeScript.
* Avoid `any`.
* Keep API logic separate from analysis logic.
* Keep analysis logic separate from UI.
* Use clear function names.
* Do not hallucinate data.
* Do not hardcode fake Codeforces stats.
* Add comments only for non-obvious logic.
* Keep MVP simple and working before adding polish.

### Testing Checklist

Test with:

* Valid rated handle
* Valid unrated handle
* Invalid handle
* User with very few submissions
* User with many submissions
* API failure
* Empty goal input
* Unrealistic goal
* Topic-specific goal
* Rating-specific goal

### Final Goal

* The app should answer:

  * What am I weak at?
  * Why am I weak there?
  * What should I practice?
  * Which problems should I solve next?
  * How do I reach my goal in this timeframe?

* Build a complete working MVP first.

* Do not overbuild.

* Make it useful enough to share with Codeforces users.
