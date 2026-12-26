import {Box3,Ray,Vector3} from 'three';

const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));

export const shortestYaw=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));

type FollowOptions={
  hero:Vector3; yaw:number; pitch:number; narrow:number;
  home:boolean; cameraDistance?:(target:Vector3,desired:Vector3)=>number;
};

export class FollowCamera {
  yaw=0;
  pitch=.31;
  private initialized=false;
  private pivot=new Vector3();
  private eye=new Vector3();
  private anticipated=new Vector3();
  private desired=new Vector3();
  private direction=new Vector3();
  private reach=0;
  readonly position=new Vector3();
  readonly look=new Vector3();

  private desiredAt(input:FollowOptions,yaw:number,pitch:number,out:Vector3){
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const extra=input.narrow*.64;
    let distance=(input.home?5.68:5.8)*(1+extra*.30)*Math.cos(pitch-.25);
    let height=1.90+Math.sin(pitch)*(input.home?5.4:5.8)+input.narrow*.28;
    if(input.home) {
      // Bounds are one continuous spring-arm limit, never an alternate lateral camera.
      const bx=input.cameraDistance?7.05:7.20,bz=input.cameraDistance?6:6.15;
      const x=clamp(this.pivot.x,-bx,bx),z=clamp(this.pivot.z,-bz,bz);
      // A smooth positive part provides early retraction during a grazing turn.
      // At the edge its value is at least the true wall-facing component.
      const positive=(d:number)=>d<=-1.5?0:d>=1.5?d:(d+1.5)*(d+1.5)/6;
      for(const [available,component] of [[bx-x,sin],[bx+x,-sin],[bz-z,cos],[bz+z,-cos]]){
        const direction=positive(component);
        if(direction>1e-6)distance=Math.min(distance,(available+.35*Math.pow(Math.max(0,-component),3))/direction);
      }
      distance=Math.max(0,distance);
      // Retain height when the horizontal arm retracts so the elevated view keeps
      // the character readable at a wall (rather than moving the camera into them).
      height=Math.min(height,input.cameraDistance?3.05:3.8);
      out.set(x+sin*distance,this.pivot.y+height,z+cos*distance);
    }else out.set(this.pivot.x+sin*distance,this.pivot.y+height,this.pivot.z+cos*distance);
  }

  update(input:FollowOptions,k:number,snap=false) {
    snap=snap||!this.initialized;
    this.initialized=true;
    const a=snap?1:1-Math.pow(1-clamp(k,0,1),2.3);
    const priorYaw=this.yaw;
    this.yaw=snap?input.yaw:this.yaw+shortestYaw(this.yaw,input.yaw)*a;
    this.pitch+=(input.pitch-this.pitch)*a;
    this.pivot.lerp(input.hero,a);
    if(!snap){
      // Keep the followed character framed during running and stair transitions.
      this.direction.copy(this.pivot).sub(input.hero);
      this.direction.y=clamp(this.direction.y,-.36,.36);
      const horizontal=Math.hypot(this.direction.x,this.direction.z);
      if(horizontal>.65){this.direction.x*=.65/horizontal;this.direction.z*=.65/horizontal}
      this.pivot.copy(input.hero).add(this.direction);
    }
    this.desiredAt(input,this.yaw,this.pitch,this.desired);
    this.eye.copy(input.hero).add(this.direction.set(0,1.48,0));
    const constrained=(desired:Vector3)=>{
      const full=this.eye.distanceTo(desired);
      return clamp(input.cameraDistance?.(this.eye,desired)??full,0,full);
    };
    const allowed=constrained(this.desired);
    let planned=allowed;
    // Anticipate obstacles in the direction of a turn, not just in the
    // currently rendered ray. This starts retracting before a narrow railing
    // passes across the view, while the current ray remains the hard limit.
    const dt=k>0&&k<1?-Math.log1p(-k)/5.1:0,turn=shortestYaw(priorYaw,this.yaw);
    if(!snap&&input.cameraDistance&&dt>0&&Math.abs(turn)>.002){
      const speed=clamp(turn/dt,-Math.PI*2,Math.PI*2);
      for(const time of [.12,.24,.40,.55]){
        this.desiredAt(input,this.yaw+clamp(speed*time,-1.2,1.2),this.pitch,this.anticipated);
        planned=Math.min(planned,constrained(this.anticipated)+time*.6);
      }
    }
    this.direction.copy(this.desired).sub(this.eye);
    const full=this.direction.length();
    // Always obey an actual obstruction immediately; gradually extend the arm
    // after it clears. The rendered position stays on the tested safe ray.
    const rate=dt>0?clamp((planned-this.reach)*a,-10*dt,6*dt):(planned-this.reach)*a;
    this.reach=snap?allowed:Math.min(allowed,this.reach+rate);
    const sin=Math.sin(this.yaw),cos=Math.cos(this.yaw);
    if(full>1e-6)this.position.copy(this.eye).addScaledVector(this.direction,this.reach/full);
    else this.position.copy(this.eye);
    this.look.set(this.pivot.x-sin*.77,this.pivot.y+1.04-(this.pitch-.31)*.38,this.pivot.z-cos*.77);
    return this;
  }
}

const hardPadding=.13,softPadding=.75;
const gap=(v:number,lo:number,hi:number)=>v<lo?v-lo:v>hi?v-hi:0;

/** A padded spring-arm query. Soft clearance begins pulling in before a ray
 * enters an obstacle, so an orbit grazing a corner does not suddenly pop.
 * A hard intersection still bounds the actual camera position. */
export function cameraObstructionDistance(target:Vector3,desired:Vector3,boxes:readonly Box3[]) {
  const delta=new Vector3().subVectors(desired,target),length=delta.length();
  if(length<1e-6)return 0;
  delta.multiplyScalar(1/length);
  const ray=new Ray(target,delta),expanded=new Box3(),hit=new Vector3(),point=new Vector3();
  let nearest=length;
  for(const box of boxes){
    // Navigation may put the eye inside a rail/stair proxy. There is no valid
    // entry distance in the containing proxy; do not use its exit as an obstacle.
    if(box.containsPoint(target))continue;
    expanded.copy(box).expandByScalar(softPadding);
    const startsSoft=expanded.containsPoint(target);
    if(!startsSoft&&!ray.intersectBox(expanded,hit))continue;
    const entry=startsSoft?0:target.distanceTo(hit);
    if(entry>length)continue;
    // Minimize squared distance from the finite ray segment to this AABB.
    // The derivative is monotonic; binary search gives a stable corner distance.
    const derivative=(t:number)=>{
      ray.at(t,point);
      return delta.x*gap(point.x,box.min.x,box.max.x)+delta.y*gap(point.y,box.min.y,box.max.y)+delta.z*gap(point.z,box.min.z,box.max.z);
    };
    if(derivative(0)<-1e-7){
      let lo=0,hi=length;
      for(let i=0;i<15;i++){const mid=(lo+hi)/2;if(derivative(mid)<0)lo=mid;else hi=mid}
      ray.at((lo+hi)/2,point);
      const separation=box.distanceToPoint(point);
      const u=clamp((softPadding-separation)/(softPadding-Math.sqrt(3)*hardPadding),0,1);
      const approach=startsSoft?clamp(-derivative(0)/.10,0,1):1;
      const weight=u*u*(3-2*u)*approach*approach*(3-2*approach);
      nearest=Math.min(nearest,length+(Math.max(0,entry-.025)-length)*weight);
    }
    expanded.copy(box).expandByScalar(hardPadding);
    // If the eye is already inside the padded proxy, use the physical box
    // rather than treating an exit intersection as an entry.
    if(expanded.containsPoint(target))expanded.copy(box);
    if(ray.intersectBox(expanded,hit)){
      const distance=target.distanceTo(hit);
      if(distance<=length)nearest=Math.min(nearest,Math.max(0,distance-.015));
    }
  }
  return nearest;
}
