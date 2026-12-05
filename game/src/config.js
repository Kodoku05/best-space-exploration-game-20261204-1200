export const WORLD = 6400;
export const CENTER = 3200;
export const TUNING = { duration:720, acceleration:95, boostAcceleration:175, maxSpeed:260, boostSpeed:390, damping:.065, scanRange:240, scanTime:1.2, harvestRange:200, harvestRate:18 };
export const PALETTE = { navy:'#040c1c', cyan:'#7bf5e6', amber:'#f6c275', green:'#9ae5a4', muted:'#7898aa', white:'#e5f6f7' };
// Bearings and radial distances create three legible, progressively richer survey rings.
export const SITE_TABLE = [
 ['Vesskar','ice',-2.6,600,12,32], ['Ondine','ocean',-1.2,650,16,38],
 ['Kharum','desert',.1,760,10,30], ['Tirane','verdant',1.5,690,14,35], ['Sable','dark',2.7,780,13,42],
 ['Pyreth','volcanic',-.55,1510,26,50], ['Lumen','crystal',-1.5,1490,25,42],
 ['Ossuary','ruins',-2.6,1420,30,46,'scanner'], ['Moth-9','derelict',2.7,1450,24,40,'sails'],
 ['Crystal Shoals','crystal',1.25,1480,20,58],
 ['Brumal','ice',-1.95,2530,52,70], ['Cinder','volcanic',-.35,2600,48,65],
 ['Aurel','desert',1.1,2510,40,62], ['Threnos','ruins',2.7,2550,60,80]
];
export const STATIONS = [{name:'Haven Dock',x:3200,y:3200},{name:'Farlight Dock',x:4690,y:2610}];
export const FIELDS = [{x:4210,y:3290,r:240},{x:2510,y:4470,r:260},{x:5300,y:2700,r:260}];
export const STORMS = [{x:3560,y:1650,r:280},{x:1620,y:3650,r:330}];
