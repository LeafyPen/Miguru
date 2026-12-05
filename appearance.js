// Placeholder art, with independent accessory anchors in percentage coordinates.
// Replace the SVG files and anchor values when original character artwork arrives.
export const FORMS=[
 {id:'slime',name:'Classic slime',asset:'assets/miguru.svg',alt:'Blue slime Miguru',anchors:{ribbon:[65,27],flower:[50,26],star:[72,42],beret:[49,23],bell:[50,76]}},
 {id:'cat',name:'Little cat',asset:'assets/cat.svg',alt:'Little lavender cat Miguru',anchors:{ribbon:[73,23],flower:[50,31],star:[75,43],beret:[50,27],bell:[49,72]}},
 {id:'chibi',name:'Chibi girl',asset:'assets/chibi.svg',alt:'Blue-haired chibi girl Miguru',anchors:{ribbon:[70,23],flower:[50,17],star:[72,32],beret:[50,15],bell:[50,64]}}
];
export function normalizeAppearance(value){return FORMS.find(f=>f.id===value)?.id||'slime'}
export function companionForm(value){return FORMS.find(f=>f.id===normalizeAppearance(value))}
export function accessoryAnchor(form,item){return companionForm(form).anchors[item]||[65,25]}
