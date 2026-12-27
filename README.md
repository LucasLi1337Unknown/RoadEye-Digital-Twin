# RoadEye Digital Twin · v0.2.0
[Launch Demand & SafeWalk](https://lucasli1337unknown.github.io/RoadEye-Digital-Twin/)

A synthetic four-way intersection for investigating how signal timing affects congestion and pedestrian exposure. WebGL shows the 3D scene. Canvas provides an overhead fallback.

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
