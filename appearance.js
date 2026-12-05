// Placeholder art, with independent accessory anchors in percentage coordinates.
// Replace the SVG files and anchor values when original character artwork arrives.
export const FORMS=[
 {id:'slime',name:'Classic slime',asset:'assets/miguru.svg',alt:'Blue slime Miguru',anchors:{ribbon:[65,27],flower:[50,26],star:[72,42],beret:[49,23],bell:[50,76],leaf:[48,24],glasses:[50,60],scarf:[50,75],heart:[74,42],clover:[74,42],bowtie:[50,76],sunglasses:[50,60],mushroom:[50,23],moon:[74,42],shell:[50,76],crown:[50,21],gem:[50,76],sparkle:[74,42],mask:[50,61],halo:[50,15]}},
 {id:'cat',name:'Little cat',asset:'assets/cat.svg',alt:'Little lavender cat Miguru',anchors:{ribbon:[73,23],flower:[50,31],star:[75,43],beret:[50,27],bell:[49,72],leaf:[50,28],glasses:[50,48],scarf:[50,72],heart:[76,45],clover:[76,45],bowtie:[50,72],sunglasses:[50,48],mushroom:[50,24],moon:[76,45],shell:[50,72],crown:[50,22],gem:[50,72],sparkle:[76,45],mask:[50,48],halo:[50,13]}},
 {id:'chibi',name:'Chibi girl',asset:'assets/chibi.svg',alt:'Blue-haired chibi girl Miguru',anchors:{ribbon:[70,23],flower:[50,17],star:[72,32],beret:[50,15],bell:[50,64],leaf:[50,13],glasses:[50,39],scarf:[50,64],heart:[75,32],clover:[75,32],bowtie:[50,64],sunglasses:[50,39],mushroom:[50,12],moon:[75,32],shell:[50,64],crown:[50,10],gem:[50,64],sparkle:[75,32],mask:[50,39],halo:[50,5]}}
];
export function normalizeAppearance(value){return FORMS.find(f=>f.id===value)?.id||'slime'}
export function companionForm(value){return FORMS.find(f=>f.id===normalizeAppearance(value))}
export function accessoryAnchor(form,item){const f=companionForm(form);return f.anchors[item]||[65,25]}
