"use strict";
/* Videojuegos. Cada línea: vídeo|título;otros nombres|año|fotogramas que no valen (títulos, menús o pantallas negras) */
const JUEGODATA=`88VKy3H4nCU|Super Mario Bros.|1985|3
Vxg5eOPmzHI|Super Mario World;Mario World|1990|
Ke8fV3LAE0U|Super Mario 64;Mario 64|1996|
PM52nJk47ps|Super Mario Odyssey;Mario Odyssey|2017|
SLptdIpW1yQ|Mario Kart 8;Mario Kart 8 Deluxe;Mario Kart|2014|
Ou6UsEf1J_o|Zelda: Breath of the Wild;The Legend of Zelda: Breath of the Wild;Breath of the Wild;The Legend of Zelda;Zelda|2017|
UhBth2jKy5M|Zelda: Ocarina of Time|1998|1
R0TdAZAJ-bc|Pokémon Rojo y Azul|1996|
jk39R6Cojfc|Animal Crossing: New Horizons;Animal Crossing|2020|
DUbwNFmQag0|Wii Sports|2006|
d4EUEsEM328|Donkey Kong Country|1994|3
3l_qRFdAI7c|Tetris|1989|13
iRV5hu395CE|Pac-Man|1980|3
zkvroXEJjIM|Sonic the Hedgehog|1991|
pXUSXwpblyY|Street Fighter II|1991|
s1YQLZ-jcUU|Crash Bandicoot|1996|1
lNQvooaZRUg|Metal Gear Solid;Metal Gear|1998|3
GBARCFStbxY|Minecraft|2011|3
o-luWQ5y53w|Portal 2|2011|1
006iRze12HQ|Half-Life 2;Half-Life|2004|
4mAMTT_cbf4|Halo|2001|
YxK1BV7mcpQ|The Witcher 3: Wild Hunt|2015|
RppDnxJacCc|Cyberpunk 2077;Cyberpunk|2020|
pSY74-B7M2c|Elden Ring|2022|2
-LKkasJ-lGI|Cuphead|2017|
G1atkq4C1KU|Hollow Knight|2017|
8Vs1VWlmNdM|Limbo|2010|3
0nkrHJSizs8|Undertale|2015|
DIzetYl3aVY|Fall Guys|2020|
N6nd7DhM2XM|Rocket League|2015|12
H3Dj5nkTxHo|Plants vs. Zombies|2009|1
IJQO-LxtwQM|GTA: Vice City|2002|
n6z7hTRkAF8|Assassin's Creed II|2009|
1CE5M9_VBUU|Doom|1993|2
BjQqd0zNI-w|The Secret of Monkey Island|1990|
H0iGNIFxYCc|Prince of Persia|1989|1
lclPQSbk6ww|Los Sims 4;The Sims 4;Los Sims;The Sims|2014|
xv3wFGGeIsI|GTA V;GTA 5;Grand Theft Auto V;Grand Theft Auto 5|2013|
YQoQwd9qwrk|GTA VI;Grand Theft Auto VI|2026|1
z1OESz4zpLs|The Last of Us Part II;The Last of Us 2|2020|
y99DqGw-jG4|The Last of Us|2013|
pyKONWsQ1ek|Spider-Man 2;Marvel's Spider-Man 2|2023|
X497wZAxwcc|Spider-Man;Marvel's Spider-Man|2018|
_oOZG5-tqpA|God of War|2018|
BavA5VIdpp0|God of War III|2010|
T4DFKOlrXCQ|Black Myth: Wukong;Wukong;Black Myth|2024|
mLDPx1_S5so|Resident Evil 2|2019|
LRFm6fOcw2w|Resident Evil 7;Resident Evil 7: Biohazard|2017|
Y1bWJhvneyI|Jedi: Fallen Order;Star Wars Jedi: Fallen Order;Star Wars Jedi;Fallen Order|2019|
bsCNrHG0g70|Batman: Arkham Knight;Arkham Knight;Batman|2015|
KQQ9bYrUyPg|Call of Duty: Modern Warfare 2;Modern Warfare 2;Call of Duty|2009|13
wNfZ8vJi4L8|Hogwarts Legacy;Harry Potter|2023|
d1fFEP9OFPI|Uncharted 4;Uncharted 4: El desenlace del ladrón|2016|
AcOpiWppO3k|Red Dead Redemption 2|2018|
2YeUJJ4xAC4|Stray|2022|
CdEi4lr4lMQ|Mortal Kombat 11;Mortal Kombat|2019|`;
const GAMES=GAMEDATA.split("\n").map(l=>{const[id,t,f,,by,y,st]=l.split("|");return{id,t:t.split(";")[0],alt:t.split(";"),f,by:by.split(";"),y:+y,st:+st}});
const GCLIPS=JUEGODATA.split("\n").map(l=>{const[id,t,y,no]=l.split("|"),a=t.split(";"),g=GAMES.find(s=>s.t===a[0]);return{id,t:a[0],alt:[...new Set([...a,...(g?g.alt:[])])],y:+y,ok:[1,2,3].filter(k=>!(no||"").includes(k))}});
const JUEGOS=[...new Map([...GAMES,...GCLIPS].map(s=>[s.t,s])).values()];
// en la cartelera los juegos se apuntan aparte, por si alguno se llama como una película
const clave=(t,m)=>m==="games"?t+" (juego)":t;
"Super Mario Bros.|Super Mario World|Super Mario 64|Mario Kart 8|Mario Kart Wii|Zelda: Breath of the Wild|Zelda: Ocarina of Time|The Legend of Zelda|Pokémon Rojo y Azul|Animal Crossing: New Horizons|Wii Sports|Donkey Kong Country|Tetris|Pac-Man|Sonic the Hedgehog|Street Fighter II|Crash Bandicoot|Minecraft|Fall Guys|Rocket League|Plants vs. Zombies|GTA: Vice City|GTA: San Andreas|Los Sims 4|GTA V|The Last of Us|Spider-Man|God of War|Hogwarts Legacy|Red Dead Redemption 2|Mortal Kombat|Mortal Kombat 11|Fortnite|League of Legends|Geometry Dash|Five Nights at Freddy's|Subway Surfers|Cuphead|Super Mario Odyssey".split("|").forEach(t=>FACIL.add(t));
"The Secret of Monkey Island|Limbo|Prince of Persia|Metal Gear Solid|Half-Life 2|Jedi: Fallen Order|Resident Evil 7|Batman: Arkham Knight|Uncharted: El tesoro de Drake|Halo|DuckTales|Diablo|Mega Man 2|Doom (2016)|Sonic the Hedgehog 3|Kingdom Hearts|Super Mario Sunshine|Super Smash Bros. Brawl|Kirby's Dream Land|Fallout 4|Hollow Knight|World of Warcraft|FIFA 98|Final Fantasy VII|Black Myth: Wukong|Stray|Tomb Raider|Genshin Impact".split("|").forEach(t=>DIFICIL.add(t));

/* personajes de la sala de juegos */
CH.push(
{n:"Mando",c:"#ff9ccf",s:`<path d="M26 36H74Q90 36 93 56L98 84Q99 96 89 95 82 94 74 80H26Q18 94 11 95 1 96 2 84L7 56Q10 36 26 36Z" fill="#7a5cff" ${o}/><path d="M34 36V28H46V36M54 36V28H66V36" fill="#ffcb3d" ${o}/><path d="M17 50h6v6h6v6h-6v6h-6v-6h-6v-6h6Z" fill="#fff" ${o} stroke-width="3"/><circle cx="81" cy="52" r="5" fill="#ffcb3d" ${o}/><circle cx="82" cy="66" r="5" fill="#ff2e7e" ${o}/>${cara(51,54,.92)}`},
{n:"Arca",c:"#ffcb3d",s:`<path d="M22 12H78V32L72 38V66L84 74V98H16V74L28 66V38L22 32Z" fill="#ff2e7e" ${o}/><path d="M27 17H73V28H27Z" fill="#ffcb3d" ${o}/><rect x="28" y="36" width="44" height="34" rx="4" fill="#bff5ff" ${o}/><path d="M20 76H80" ${o}/><path d="M34 86V78" ${o}/><circle cx="34" cy="76" r="5" fill="#ffcb3d" ${o}/><circle cx="56" cy="85" r="4" fill="#fff" ${o}/><circle cx="69" cy="85" r="4" fill="#3ce0b8" ${o}/><g transform="translate(0 -3)">${cara(50,51,.82)}</g>`},
{n:"Vida",c:"#3ce0b8",need:170,s:`<path d="M18 26H38V34H46V42H54V34H62V26H82V34H90V58H82V66H74V74H66V82H58V90H42V82H34V74H26V66H18V58H10V34H18Z" fill="#ff2e7e" ${o}/><path d="M22 34H34V40H26V50H20V36Z" fill="#fff"/>${cara(50,52)}`});
