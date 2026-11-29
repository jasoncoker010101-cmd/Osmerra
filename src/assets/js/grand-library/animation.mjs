const clamp = x => Math.max(0, Math.min(1, x));
export const smooth = x => (x=clamp(x), x*x*(3-2*x));
export const interval = (time, from, to) => smooth((time-from)/(to-from));
export const damp = (value, target, speed, dt) => target+(value-target)*Math.exp(-speed*dt);

// The volume first clears the case, then turns into reading position. The
// inverse sequence shuts the cover before the book re-enters the case.
export function bookPose(time, returning=false) {
  return returning ? {
    extract: 1-interval(time,.79,1),
    travel: 1-interval(time,.27,.81),
    turn: 1-interval(time,.38,.79),
    cover: 1-interval(time,0,.33),
    leaves: 1-interval(time,0,.22)
  } : {
    extract: interval(time,0,.25),
    travel: interval(time,.23,.91),
    turn: interval(time,.25,.82),
    cover: interval(time,.60,.96),
    leaves: interval(time,.67,1)
  };
}
