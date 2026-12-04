// Integer hundredths preserve the inclusive lower and exclusive upper boundaries.
export function histogram(bins, lower, upper, width) {
  const rows=Array.from({length:Math.ceil((upper-lower)/width)},(_,i)=>({lo:lower+i*width,hi:Math.min(upper,lower+(i+1)*width),counts:[0,0]}));
  for(const [mass,opposite,same] of bins){
    if(mass<lower || mass>=upper) continue;
    const bucket=rows[Math.floor((mass-lower)/width)].counts;
    bucket[0]+=opposite;bucket[1]+=same;
  }
  return rows;
}
export const binName=r=>(r.lo/100).toFixed(2)+'–'+(r.hi/100).toFixed(2);

export const views={
  psi:{range:[250,370],width:10,title:'The J/ψ peak',
    hint:'Look near 3.1. The opposite-charge bars jump up and fall again while the matching-charge bars keep falling. This is the pattern expected when a J/ψ (say “jay sigh”) decays into two muons.'},
  ups:{range:[800,1150],width:25,title:'The Upsilon peak',
    hint:'Look near 9.5. The opposite-charge bump is easy to miss when you zoom out. Compare it with the intervals on either side, then check whether matching charges show the same bump.'},
  z:{range:[6500,11000],width:100,title:'The Z boson peak',
    hint:'Look across several bars near 91. Together they form a broad rise in opposite-charge pairs. With so few events, the tallest single bar can sit to one side of the expected Z mass.'},
  low:{range:[200,1200],width:25,title:'Two peaks on one scale',
    hint:'Find the tall J/ψ spike near 3.1, then look farther right for the smaller Upsilon bump near 9.5. Open the Upsilon view to see how changing the vertical scale makes the smaller peak easier to spot.'}
};

export function intervalIndex(rows,edge,series){
  const match=rows.findIndex(r=>r.lo<=edge && edge<r.hi);
  return match>=0?match:rows.reduce((best,r,k)=>r.counts[series]>rows[best].counts[series]?k:best,0);
}
