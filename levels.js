// Each node = one winch-tether commutator: n = segments, w/amp/freq = rotor speed (rad/s), rev = seconds between spin reversals.
// cone = spotlight half-angle, cs = spotlight speed, rate = dock progress/s at full current, snap = avg seconds between cable snaps.
const N=(x,y,n,w,amp=0,freq=0,rev=0)=>({x,y,n,w,amp,freq,rev});
export const LEVELS=[
{name:'Calm Dock (Guided)',cone:1.1,cs:.9,rate:3,snap:0,par:60,guide:true,
 nodes:[N(480,230,2,.9)],
 hint:'Move the tender (WASD/arrows/tap) next to the node, then SPACE flips its brush when the FLIP! cue shows. Keep current GREEN.'},
{name:'Multi-Node Dock',cone:.7,cs:1.3,rate:3.5,snap:11,par:75,
 nodes:[N(250,230,4,1.2),N(710,230,4,1.4),N(480,400,2,.9)],
 hint:'3 nodes. Snapped cables recoil to a new spot: reposition the tender beside them to re-splice.'},
{name:'Surging Rotors',cone:.52,cs:1.7,rate:3.5,snap:8,par:85,
 nodes:[N(250,230,4,1.3,.5,.5),N(710,230,6,1.2,.3,.7),N(480,400,4,1.1,.4,.4)],
 hint:'Rotor speeds surge. Read the segment edges as the spotlight sweeps by.'},
{name:'Storm Dock',cone:.42,cs:2.1,rate:3.8,snap:6,par:100,
 nodes:[N(230,200,6,1.3,.3,.6,9),N(730,200,4,1.5,.4,.5,8),N(250,410,4,1.2,.3,.7,10),N(710,410,6,1.3,.2,.6,7)],
 hint:'Four nodes, reversing rotors, rapid cable snaps. Stay sharp.'}];
