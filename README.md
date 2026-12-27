# RoadEye Digital Twin · SchoolZone v0.3.1

[Open SchoolZone](https://lucasli1337unknown.github.io/RoadEye-Digital-Twin/) · [Original single-junction lab](https://lucasli1337unknown.github.io/RoadEye-Digital-Twin/lab.html)

## Build & train
Choose a building type, then select one of nine plots. The grid is oriented like Top view. Changes restart the minute with the same seed. A–D are northwest, northeast, southwest and southeast. Use Tracks to inspect motion using known coordinates. Those vectors are extrapolations, not YOLO detections.

Eight continuous through lanes cross the district. Vehicles enter beyond the boundary and pass beneath portals. Bordering schools add signs at all four approaches and cap target speed at 5 m/s starting 28 m upstream. In automatic mode drivers in those zones also yield to nearby walkers. School, shop, home and park demand weights are 6, 4, 2 and 1. Each tick is 100 ms. All distances, speeds and behaviors are synthetic.

A close approach counts once per pair within 3.3 m laterally and less than the larger of 3 m or 1.5 seconds of travel longitudinally. Contacts use axis-aligned vehicle envelopes. These are simplified game rules. After 30 s each plot averages its adjacent junction scores, each computed as 100 × exp(−(8 contacts + 1.5 close approaches) / max(1, passes + completed walks)). A close approach can precede a contact. Low exposure can yield 100 with little evidence. Never use the scores to assess actual buildings or road safety.

## Community learning
Finish a minute to retain the latest 60 unique layout/seed pairs locally. Share trial opens a public GitHub issue draft. Review and submit to contribute. A GitHub account is required to submit. No account is needed to use the model. The public title must match `SchoolZone v3 132010212 seed 42` with a nine-digit layout (0–3) and seed (1–999999). The browser requests the 100 most recent issues, skips PRs and replays up to 24 distinct valid examples. Refresh to update. No submitted score, issue body, camera image or author profile is used for learning. GitHub receives ordinary network requests and associates posts with your account. Clearing local trials does not delete public issues.

The coach fits distance-weighted k-nearest neighbors on these examples, using Hamming distance and up to seven neighbors. It ranks swaps, simulates the six most promising candidates under the same seed and recommends the highest mean score among those. Training examples are unreviewed. The search is bounded and can miss better layouts. GitHub outages or rate limits can restrict the available corpus.

## Officer challenge
Start a 60-second round. All junctions initially hold vehicles. Arrow keys release a travel axis. Space holds incoming vehicles. Vehicles past the stop line continue. Releasing an axis immediately can conflict with the previous movement. Walker timing is independent. No automatic phasing or yielding in this mode.

Swipe up or right on the practice panel. The optional webcam mode uses MediaPipe Pose, with an external model and runtime loaded on request. Lift the left wrist above shoulder level to stop. To release the selected axis, extend both arms then sweep the right hand inward. These are simplified game cues inspired by traffic gestures, not certified traffic instructions. No frames are stored or uploaded by the app.

Report counts distinguish all entrants from eligible participants (entered by 45 s, cleared or hit). Clear means at least one junction crossed without contact, or a finished walk. Grade = rounded 75% vehicle clearance + 25% walker completion minus four per collision and eight per lost life, floored at zero. Each entrant has one fictional life. A walker hit at 9 m/s or higher loses a game life. This arbitrary rule has no clinical meaning.

## Development
Node 22+. Run npm ci, npm test and npm run build. The build writes index.html and lab.html. The district model, renderer, controls and coach are in district.mjs, render.js, gestures.js and coach.mjs. Three.js license included.


A synthetic four-way intersection for investigating how signal timing affects congestion and pedestrian exposure. WebGL shows the 3D scene. Canvas provides an overhead fallback.

## Legacy single-junction experiment
## Try an experiment
1. Select vehicle and pedestrian demand and the fraction of pedestrians starting immediately. Other walkers start during parallel green, including late in the phase. Changes restart playback at 1:00.
2. Select **Next alert** to advance up to 15 simulated minutes and pause at a new projected overlap. Inspect the highlighted walker and approach. Select Play to continue.
3. Compare the 26 s north–south baseline with your plan and export CSV. Each comparison runs independently from 0:00 to 15:00 using seed 42. Class and crossing rows are two breakdowns of the same flags. Do not add them together.

## Model and limits
Demand projects arrivals and peak simultaneous stopped vehicles for the next minute using the rounded mean of up to three completed minutes. The previous arrival forecast is compared with observed synthetic arrivals. This simple baseline lags abrupt changes.

SafeWalk projects the time intervals when a walker and a vehicle occupy overlapping space along both axes over the next 3 s. A flag requires intersecting intervals. Each walker–vehicle pair counts once per crossing. Both inbound and outbound lanes are checked. Speeds below 0.2 m/s and inbound vehicles held behind a closed signal are excluded. Vehicle envelopes vary by class. Vehicles do not yield to walkers. No turning movements, evasive actions, blind spots or real sensors are modeled. A flag can disappear when speeds change. Neither flags nor their absence determine real-world safety. Never use this to decide when to cross.

Each 100 ms tick generates arrivals independently by approach, 34% each north and south, 16% each east and west. Cars, motorcycles, mopeds and standing e-scooters have assumed shares of 65/15/10/10% and speed caps of 12/11/8/5 m/s. All use 6.5 m minimum center spacing. Separate random streams isolate pedestrian demand and vehicle mix. Stopped means upstream speed under 0.5 m/s or pending entry. Average stopped seconds divide accumulated stopped time by all arrivals including unfinished trips.

## Reproduce
Use Node 22+, then run `npm ci`, `npm test`, `npm run build`. Open index.html. Edit template.html and app.js for UI, fallback.js for Canvas, model.mjs and crossing.mjs for simulation. Three.js license included.

At 1,800 vehicles/h and 360 walkers/h with 10% immediate starts, seed 42 produced 444 vehicles and 91 pedestrians. The 26 s plan gave 11.6 stopped seconds per arrival and 6 flags. The 34 s plan gave 10.7 seconds and 7 flags. A single seed does not establish which plan is preferable.

## Camera diagnostics · 0.3.1

In Officer mode, enable the camera before starting a round. Preview begins after browser permission. Stop camera, leaving Officer mode or finishing a round stops capture. No audio is requested. Frames remain in the browser. External downloads require access to jsDelivr, Google Storage and Hugging Face.

- Amber pixels indicate changes in the green channel on a 48 × 36 grid. They also respond to lighting changes.
- Blue arm segments use MediaPipe Pose Landmarker Lite. The command readout shows the last recognized gesture. This uses arm positions and wrist displacement, not finger recognition.
- Mint boxes show YOLO11n object confidence above 36% for people, bicycles, cars, motorcycles, buses, trucks and traffic lights. Inference runs on sampled frames in a worker using ONNX Runtime Web. Boxes can lag movement. Weights are a [third-party ONNX export](https://huggingface.co/aaurelions/yolo11n.onnx/tree/f46d9b72aa9a0f02bc00484446e2310b1a549bce) identified as Ultralytics YOLO11n (AGPL-3.0 in model metadata). The browser does not run PyTorch .pt files. Simulation tracks remain separate.

Run npm run build after editing vision.js or yolo-worker.js. Test the preview with camera access allowed, denied and with external model downloads blocked.
