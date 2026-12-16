// One curve per light style. Both the renderer and the tracking shot use the
// same projection. u runs from the tip (0) to the foot (1), z faces the viewer.
function bandPath(t,s){
 const double=s.band==='double',pearl=s.band==='pearl',g=s.guide||0;
 const k=t*s.spin;
 if(s.band==='silk'){
   const phase=k*.00225-2.52+g,sweep=3.64*TAU,maxRadius=s.kind===1?308:s.kind===3?291:302;
   return {phase,sweep,maxRadius,at(u){
     const a=phase+sweep*u,fold=a*1.56+t*.51,roll=sin(fold);
     const r=13+(maxRadius-13)*u+4.6*sin(10*u)+3.5*roll;
     const rise=3.8*sin(13*u+t*.55)+2.4*sin(fold+.74);
     return [cos(a)*r,215+623*u+.061*r*sin(a)+rise,sin(a),r,a,fold]
   }}
 }
 if(s.kind===1){
   const phase=pineAngle(t,s)+2.05+g+k*.0034,sweep=(double?3.14:4.32)*TAU;
   return {phase,sweep,at(u,lane=0){
     const a=phase+lane*PI+u*sweep,r=21+u*249+8*cos(a*3),z=sin(a);
     return [cos(a)*r,227+u*577+z*r*pinePitch+sin(2*a+u*7)*4,z,r,a]
   }}
 }
 if(lightTree(s)){
   const phase=1.06+k*.00246+g,sweep=(double?3.55:pearl?4.1:5.83)*TAU;
   return {phase,sweep,at(u,lane=0){
     const a=phase+sweep*u+PI*lane,r=13+u*(s.kind===0?290:267)+4*cos(15*u+t*.62),z=sin(a);
     return [cos(a)*r,212+618*u+z*r*.042+4*sin(14*u+phase),z,r,a]
   }}
 }
 const phase=k*.0024+1.7+g,sweep=(double?3.4:4.35)*TAU;
 return {phase,sweep,at(u,lane=0){
   const r=(13+u*281)*1.03,a=phase+lane*PI+u*sweep,z=sin(a);
   return [cos(a)*r,217+608*u+z*r*.163,z,r,a]
 }}
}


