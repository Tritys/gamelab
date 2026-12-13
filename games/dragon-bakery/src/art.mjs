// Original vector icons. The distinct silhouettes remain readable at 40px.
const foods=[
'<ellipse cx="25" cy="29" rx="18" ry="13"/><path d="M12 27q13-19 26 0M18 22l6 9m5-12 5 9" fill="none"/>',
'<path d="M6 34Q4 17 20 13L39 16q10 10 5 19z"/><path d="M15 19l7 10m5-12 7 11"/><g fill="#54835b"><path d="M9 29l8-5-3 8zM29 32l9-5-3 8z"/></g>',
'<path d="M6 37L24 9 44 37z"/><path d="M12 32l12-17 13 17z" fill="#edc579"/><path d="M20 28q4-8 9 0" fill="none"/>',
'<path d="M12 27h26l-5 15H17z" fill="#a17d57"/><path d="M9 26q0-9 7-11 5-12 14-3 12 0 12 14z"/><g fill="#6c567e"><circle cx="18" cy="20" r="3"/><circle cx="31" cy="17" r="3"/></g>',
'<path d="M5 33Q1 15 23 10q24 0 22 23L34 39l3-12H13l3 12z"/><path d="M14 15l4 10m8-14v14m9-10-4 10" fill="none"/>',
'<path d="M37 9Q14 5 8 25q-5 18 16 19 13 0 18-12Q16 36 25 16z"/><circle cx="17" cy="29" r="2" fill="#fff1b1"/>',
'<path d="M9 34q-9-13 3-20 8-4 13 11 5-15 13-11 12 7 3 20-10 9-16-2-6 11-16 2z" fill="none" stroke-width="6" stroke="#b8793e"/><path d="M14 15l2 2m20 1 2-2m-15 18 2 2" stroke="#fff1bf"/>',
'<ellipse cx="25" cy="32" rx="20" ry="9"/><ellipse cx="25" cy="26" rx="19" ry="9" fill="#eac17d"/><path d="M13 25q8-11 12 0-5 8-12 0zm12 0q5-11 11 0-5 8-11 0z" fill="#9cbb72"/>',
'<rect x="8" y="16" width="34" height="24" rx="12"/><ellipse cx="32" cy="28" rx="10" ry="12" fill="#92bd8d"/><path d="M32 22q-9 1-3 8 7 5 8-3" fill="none"/>',
'<path d="M5 27h40l-6 13H11z"/><ellipse cx="25" cy="26" rx="20" ry="8" fill="#fff1bf"/><path d="M17 25q8-8 16 0" fill="none"/>',
'<path d="M8 36Q2 14 25 9q23 5 17 27l-17 7z"/><path d="M25 42V12M25 42 13 18M25 42l13-24" fill="none"/>',
'<path d="M7 25h36l-7 16H14z"/><g fill="#a65e77"><circle cx="14" cy="23" r="6"/><circle cx="25" cy="19" r="7"/><circle cx="36" cy="23" r="6"/></g><path d="M25 13l5-6 5 5" fill="#69976c"/>',
'<path d="M5 37V24L17 11l8 6 8-7 12 14v13z"/><path d="M15 24l5 8m8-10 6 10" fill="none"/>',
'<path d="M9 36q-9-9 4-16l17-9q13-6 14 5 1 8-9 12L19 39q-5 4-10-3z"/><path d="M14 20l11 10m-3-15 11 10m-3-14 10 8" fill="none"/>',
'<path d="M18 16q-7-10 7-12 14 2 7 12l12 6-4 7-9-5 4 17-8 2-2-11-3 11-8-2 5-17-10 5-4-7z"/><path d="M21 12h1m6 0h1m-4 12v8" stroke="#fff4d8"/>',
'<path fill-rule="evenodd" d="M25 6a20 20 0 1 0 0 40 20 20 0 0 0 0-40zm0 12a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path d="M7 21q9-9 18-11 9 2 18 11" fill="none" stroke="#d85e42" stroke-width="5"/>',
'<path d="M5 27h40l-5 14H10z"/><ellipse cx="25" cy="26" rx="19" ry="9" fill="#624464"/><path d="M10 23l24 10M17 18l24 10M35 19L13 31m13-15-16 10" stroke="#e9b86c"/>',
'<path d="M12 27h26l-5 15H17z"/><path d="M9 27l8-15 8 5 8-12 9 22z" fill="#93c0d0"/><path d="M17 12l8 15 8-22" fill="none"/>',
'<path d="M10 29q-7-15 8-15 3-12 14-6 8 2 5 10 9 4 3 11l-5 11H15z"/><path d="M13 30h25" fill="none"/>',
'<rect x="5" y="15" width="40" height="26" rx="13" fill="#d68ca8"/><rect x="5" y="25" width="40" height="7" rx="3" fill="#fff1d2"/><path d="M10 22h30m-30 13h30" fill="none"/>',
'<path d="M6 19l30-9 8 8v22H6z" fill="#735041"/><path d="M6 20l30-9 8 7-29 9z" fill="#a16d52"/><path d="M7 29h36M7 35h36" stroke="#e6b283"/>',
'<rect x="8" y="8" width="34" height="34" rx="5" transform="rotate(12 25 25)"/><path d="M17 9v32M25 9v32M33 9v32M9 17h32M9 25h32M9 33h32" transform="rotate(12 25 25)" fill="none" stroke="#a37035"/>',
'<path d="M7 27h36l-6 15H13z" fill="#e2d9c8"/><path d="M10 27q-3-12 6-15 5-10 15-3 13-1 10 18z" fill="#fff2bd"/><path d="M15 29v9m10-9v9m10-9v9" fill="none"/>',
'<path d="M5 26h40l-5 15H10z"/><ellipse cx="25" cy="25" rx="19" ry="9" fill="#e0a96a"/><path d="M25 15l9 5-3 11-6 4-6-4-3-11z" fill="#9ba5a6"/><path d="M25 18v12m-5-7h10" stroke="#fff1b8"/>',
'<path d="M5 33q-4-12 7-16 4-11 15-7 9-1 11 9 12 1 7 14-8 10-20 6-12 4-20-6z" fill="#f4ead5"/><path d="M13 30q12 4 24 0" fill="none"/>',
'<rect x="5" y="17" width="40" height="20" rx="10"/><path d="M7 21q18-15 36 0v5H7z" fill="#7c739d"/><path d="M25 10l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffe79b"/>',
'<circle cx="25" cy="26" r="19"/><circle cx="25" cy="26" r="10" fill="#f9d879"/><path d="M25 7v7m0 24v7M6 26h7m24 0h7M12 13l5 5m16 16 5 5m0-26-5 5M17 34l-5 5" fill="none"/>',
'<path d="M7 39q-1-8 9-11-8-8 3-13 8-3 8-12 12 13 7 23 10 2 9 13z" fill="#dae7ec"/><path d="M16 28q10 5 18-2M19 15q7 4 13 2" fill="none"/>',
'<path d="M5 27h40v15H5z" fill="#963e54"/><path d="M5 27q20-12 40 0v7H5z" fill="#e27753"/><path d="M17 23Q12 15 18 10l-2-6 10 5 8-6-1 9 8 7-7 6-13 0z" fill="#ffb96a"/><path d="M22 18l7-3 3 4-7 2z" fill="#fff4c2"/><path d="M12 37l5-3 5 3 5-3 5 3 5-3" fill="none" stroke="#ffcf7e"/>',
'<path d="M4 34Q1 12 25 10q24 2 21 24-20 17-42 0z" fill="#eab760"/><path d="M25 9v31M25 17l-9-7m9 14 10-8m-10 16-13-8" stroke="#fff3b8"/><path d="M11 33l4-4m20 4 4-4" fill="none"/>'
];
const crew=[
'<circle cx="14" cy="12" r="8"/><circle cx="36" cy="12" r="8"/><ellipse cx="25" cy="29" rx="16" ry="19"/><ellipse cx="25" cy="32" rx="8" ry="6" fill="#ebc5ac"/><path d="M8 30l-6-2m40 2 6-2"/>',
'<path d="M22 24Q0 1 3 25l19 11M28 24Q50 1 47 25L28 36" fill="#c7deca"/><circle cx="25" cy="14" r="9"/><path d="M25 22l-13 23h26z"/><path d="M36 8l5-5m0 0 4 5m-4-5v10"/>',
'<path d="M10 19L25 3l15 16z"/><circle cx="25" cy="25" r="13"/><path d="M11 29q14 6 28 0L25 47z" fill="#eee0c8"/><path d="M18 25h2m10 0h2"/>',
'<path d="M14 17L2 13l11 17m23-13 12-4-11 17"/><circle cx="25" cy="21" r="12"/><path d="M9 46q1-18 16-18t16 18z"/><path d="M13 12q12-15 24 0L25 19z" fill="#d6c16d"/>',
'<path d="M10 19L2 8l15 4 8-5 8 5 15-4-8 11 2 15-17 10-17-10z" fill="#87a76c"/><path d="M13 29l8 3 9-3 7 4" fill="none"/><path d="M19 33l3 6 3-6m5 0 3 6 3-6" fill="#fff4dc"/>',
'<path d="M13 4h24l7 12-6 12 8 16H4l8-16-6-12z" fill="#a5a49b"/><path d="M14 15h22M13 28h24M25 28v16" fill="none"/><path d="M17 20h5m6 0h5" stroke="#6e8d70" stroke-width="3"/>',
'<path d="M6 19L28 2l8 13 10 4z"/><circle cx="25" cy="25" r="12"/><path d="M17 27l8 19 8-19" fill="#e9ddc9"/><path d="M42 25v21M39 25l3-6 3 6"/>',
'<path d="M10 14L25 5l15 9v21L25 46 10 35z" fill="#aab7b9"/><path d="M11 20h28v12H11z" fill="#5b625e"/><path d="M18 25h4m6 0h4" stroke="#f8e2a8"/><path d="M25 5V2" stroke="#bb724c" stroke-width="4"/>',
'<path d="M11 33Q1 16 4 7l12 9 7 8-4 15z" fill="#ae794e"/><path d="M5 13l10 15m-4-10 10 12" fill="none" stroke="#ffdd9b"/><path d="M12 38q3-14 16-14l12 13-7 8H12z" fill="#b98751"/><path d="M19 27Q13 15 25 9l2-6 5 7 10 7-2 10-15 4z" fill="#f2e3bf"/><path d="M39 17l10 6-10 5-7-4z" fill="#efb24c"/><path d="M30 16h4" stroke="#49303c" stroke-width="3"/><path d="M19 44l-5 4h10m10-4 4 4h-9" fill="#efb24c"/>',
'<path d="M13 27 3 8l20 12 20-12-5 20 5 10-18 7-17-10z"/><path d="M17 18l-3-13 10 8 8-8 4 14" fill="#f3d9a8"/><path d="M16 33q10 4 18 0" fill="none"/>'
];
const equipment=['<path d="M6 44V24Q6 6 25 6t19 18v20z"/><path d="M14 44V26q0-12 11-12t11 12v18z" fill="#70503e"/><path d="M20 40q-6-9 5-18-1 9 7 11v7z" fill="#f9be64"/>','<path d="M7 24h36l-7 18H14z"/><ellipse cx="25" cy="24" rx="18" ry="9" fill="#f1d8ae"/><path d="M30 19 40 5" stroke-width="5"/><path d="M14 13l3-6 3 6" fill="#fff1ac"/>','<path d="M5 16h40v8H5zM10 24h30v20H10z"/><path d="M9 16V8h32v8M17 29v10m16-10v10" fill="none"/>'];
const petDetails=['<path d="M17 15l-4-10 10 9m9 0 7-9-1 14" fill="#f2c578"/>','<path d="M18 16Q4 0 10 21m22-5Q47 0 40 21" fill="#b6d59b"/><path d="M22 9l4-6 4 8" fill="#639b75"/>','<path d="M15 17l-8-8 2 20m26-12 8-8-2 20" fill="#b7d9e8"/><path d="M22 14l3-12 4 12" fill="#c6e8ee"/>','<path d="M12 18q-8-14 6-13 7-10 15 0 14 0 5 13" fill="#f5d9ea"/>','<path d="M12 15l-4-10 13 6 4-9 5 9 12-6-4 10z" fill="#f6d775"/><path d="M6 25l-4 4 4 4m38-8 4 4-4 4" stroke="#e1b45c"/>'];
export function iconArt(shape=0,color='#c88a4e',type='food'){
 let a;if(type==='food')a=foods[shape%foods.length];else if(type==='equipment')a=equipment[shape%3];else if(type==='pet')a=petDetails[shape%5]+'<path d="M35 36q11 6 11-5 5 13-9 13M15 30 3 19l2 17 10 5m21-11 11-11-2 17-10 5"/><ellipse cx="25" cy="36" rx="12" ry="11"/><ellipse cx="25" cy="37" rx="7" ry="8" fill="#ffe3ad"/><path d="M11 25q0-12 14-13 15 1 15 14l-3 8-12 4-12-5z"/><path d="M15 29q10 5 20 0l-3 6H18z" fill="#ffd3a0"/><path d="M19 32q6 4 12 0" fill="none"/><ellipse cx="19" cy="24" rx="4" ry="5" fill="#fff1b1"/><ellipse cx="31" cy="24" rx="4" ry="5" fill="#fff1b1"/><path d="M19 21v6m12-6v6" stroke="#302237" stroke-width="2.5"/><path d="M14 43l-4 4h10m16-4 4 4H30" fill="#ffe3ad"/>';else if(type==='guest'&&shape===10)a='<path d="M10 15 6 5l13 7 6-10 6 10 13-7-4 10z" fill="#e5bf68"/><circle cx="25" cy="25" r="12"/><path d="M8 46q1-15 17-17t17 17z" fill="#9b6681"/><path d="M20 24h1m8 0h1" stroke="#49392f"/>';else if(type==='guest'&&shape===11)a='<path d="M8 15q2-12 17-12t17 12z" fill="#7c927a"/><circle cx="25" cy="25" r="12"/><path d="M8 46q1-15 17-17t17 17z"/><path d="M15 38h20M20 24h1m8 0h1"/><circle cx="36" cy="40" r="5" fill="#e8bd6d"/>';else {color=['#cba5a0','#9ee5ce','#e2a76b','#e6cb99','#94ca79','#adb7db','#ae98ea','#b8c5e0','#e9bb78','#f17b50'][shape%10];a=crew[shape%10]+'<circle cx="20" cy="23" r="1.7" fill="#392f2a"/><circle cx="30" cy="23" r="1.7" fill="#392f2a"/>';}
 return `<div class="art" aria-hidden="true"><svg viewBox="0 0 50 50" fill="${color}" stroke="#542f38" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="25" cy="45" rx="18" ry="3" fill="#151627" opacity=".45" stroke="none"/>${a}${type==='food'?'<path d="M11 9l2-4 2 4 4 2-4 2-2 4-2-4-4-2z" fill="#ffe5a0" stroke="none" opacity=".75"/>':''}</svg></div>`;
}
