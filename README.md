# RoadEye Digital Twin · v0.1.0
[Launch the interactive 3D lab](https://lucasli1337unknown.github.io/RoadEye-Digital-Twin/)

Offline 3D signal timing experiment. Open index.html in a WebGL-enabled desktop browser. Live playback starts 60 seconds into the run. Reset restores that snapshot. The separate experiment always covers seconds 0–900. Export CSV saves the comparison.

## Development
Use Node 22+, run `npm ci`, `npm test`, then `npm run build`. Edit template.html, app.js (Three.js scene and UI) and model.mjs (simulation). Never hand-edit the compiled HTML. Three.js MIT notice included.

## Method
Each 100 ms tick independently generates arrivals on four approaches, with probabilities proportional to hourly demand (34% each north and south, 16% each east and west). Opposing through lanes share green. Cars start at rest 90 m upstream, accelerate at up to 2.4 m/s² to 12 m/s and follow a square-root stopping envelope. A hard gap constraint enforces 6.5 m between centers. Amber closes entry immediately. Cleared counts cars passing 12 m downstream. Stopped counts speeds below 0.5 m/s upstream plus waiting entries beyond the road. Peak is simultaneous stopped vehicles across all approaches. Average stopped time divides cumulative vehicle-seconds by all arrivals including unfinished trips.

## Experiment
Run npm test to reproduce 30 paired 15-minute trials per timing, seeds 1–30, demand 1800/h. Means use rounded trial stop times. The UI separately illustrates seed 42.

|N–S green (s)|E–W green (s)|Stopped s/arrival|Cleared|Peak stopped|
|---|---|---|---|---|
|26|26|10.76|429.63|21.47|
|30|22|9.68|431.17|18.93|
|34|18|9.12|432.53|16.90|
|40|12|9.49|434.33|15.77|

34 s reduced mean stops in 30/30 comparisons with baseline. Test directional fairness before choosing a plan. Empty initial state and finite horizon bias results. Synthetic model only, no camera calibration, real sensor sync, turns, pedestrians, reaction times or realistic emergency braking. Unsuitable for operational decisions.

## Next issue
Measure stopped time separately by approach. Add a conservation test and a regression case for east–west starvation. Develop on a feature branch and include before/after metrics in the pull request.
Without WebGL the site automatically switches to a Canvas plan view using the same simulation.
