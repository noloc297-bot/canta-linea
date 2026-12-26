// id de YouTube | título y otros nombres válidos | tema | dirección o estudio | música | año | segundo en el que empieza
const SCOREDATA=`3qn7M6aLLHg|Tiburón;Jaws|Tema principal|Steven Spielberg|John Williams|1975|15
7AR6KQOiNHA|E.T., el extraterrestre;E.T.;El extraterrestre|Flying|Steven Spielberg|John Williams|1982|10
78N2SP6JFaI|Superman|Tema principal|Richard Donner|John Williams|1978|40
057A1RdssoU|La lista de Schindler;Schindler's List|Tema principal|Steven Spielberg|John Williams|1993|15
CL_3mlOPnGI|El señor de los anillos: La comunidad del anillo;El señor de los anillos;La comunidad del anillo;The Lord of the Rings|Concerning Hobbits|Peter Jackson|Howard Shore|2001|25
ps_RXJ69iQA|Forrest Gump|Suite|Robert Zemeckis|Alan Silvestri|1994|0
Me-VhC9ieh0|Psicosis;Psycho|La escena de la ducha|Alfred Hitchcock|Bernard Herrmann|1960|0
m6Q4_-DNVFg|Halloween;La noche de Halloween|Tema principal|John Carpenter|John Carpenter|1978|0
8c-hUWNiG8A|El exorcista;The Exorcist|Tubular Bells|William Friedkin|Mike Oldfield|1973|0
pVZ2NShfCE8|Terminator 2;Terminator;Terminator 2: El juicio final|Tema principal|James Cameron|Brad Fiedel|1991|10
e8TZbze72Bc|Regreso al futuro;Back to the Future|Tema principal|Robert Zemeckis|Alan Silvestri|1985|10
2pCv7k_Hzvg|El último mohicano;The Last of the Mohicans|The Gael|Michael Mann|Trevor Jones;Randy Edelman;Dougie MacLean|1992|30
e-QFj59PON4|2001: Una odisea del espacio;2001: A Space Odyssey;Una odisea del espacio;2001|Así habló Zaratustra|Stanley Kubrick|Richard Strauss|1968|15
pEq62PV2GUM|Amélie;Amelie Poulain|Comptine d'un autre été|Jean-Pierre Jeunet|Yann Tiersen|2001|0
w1B3Mgklfd0|El caballero oscuro;The Dark Knight;Batman|Tema principal|Christopher Nolan|Hans Zimmer;James Newton Howard|2008|60
72MeeEMDXps|Los Vengadores;The Avengers|The Avengers|Joss Whedon|Alan Silvestri|2012|30
U9FzgsF2T-s|Agente 007 contra el Dr. No;Dr. No;James Bond;007;Agente 007|Tema de James Bond|Terence Young|Monty Norman;John Barry|1962|0
VyZiIuMufTA|La pantera rosa;The Pink Panther|Tema principal|Blake Edwards|Henry Mancini|1963|8
uirBWk-qd9A|Desayuno con diamantes;Breakfast at Tiffany's|Moon River|Blake Edwards|Henry Mancini;Audrey Hepburn|1961|15
RuxHLzwlDY4|Lawrence de Arabia;Lawrence of Arabia|Obertura|David Lean|Maurice Jarre|1962|55
8XDB7GMnbUQ|Los siete magníficos;Los 7 magníficos;The Magnificent Seven|Tema principal|John Sturges|Elmer Bernstein|1960|5
HYm0wfQZuSU|Hasta que llegó su hora;Once Upon a Time in the West|Armónica|Sergio Leone|Ennio Morricone|1968|5
cCEwUFtjAr4|El bueno, el feo y el malo|El éxtasis del oro|Sergio Leone|Ennio Morricone|1966|40
oc3Cq89P97Y|Réquiem por un sueño;Requiem for a Dream|Lux Aeterna|Darren Aronofsky|Clint Mansell;Kronos Quartet|2000|0
ebMrRxK5S3U|Kill Bill;Kill Bill Vol. 1|Battle Without Honor or Humanity|Quentin Tarantino|Tomoyasu Hotei|2003|0
VMfs1rlw4tc|Eduardo Manostijeras;Edward Scissorhands|Ice Dance|Tim Burton|Danny Elfman|1990|0
WYeDsa4Tw0c|1492: La conquista del paraíso;1492;La conquista del paraíso|Conquest of Paradise|Ridley Scott|Vangelis|1992|30
_bVOuOnO6mY|Solo en casa;Home Alone|Tema principal|Chris Columbus|John Williams|1990|0
Qx2gvHjNhQ0|Superdetective en Hollywood;Beverly Hills Cop|Axel F|Martin Brest|Harold Faltermeyer|1984|10
gonKhSIBP54|La misión;The Mission|Tema principal|Roland Joffé|Ennio Morricone|1986|10
lcCYhDu4_ZY|Batman|The Batman Theme|Tim Burton|Danny Elfman|1989|20
oZktSPrGSck|Bitelchús;Beetlejuice|Tema principal|Tim Burton|Danny Elfman|1988|10
Bx4aK-YsPeU|Taxi Driver|Tema principal|Martin Scorsese|Bernard Herrmann|1976|20
YfczFtTvzbg|Érase una vez en América;Once Upon a Time in America|Tema principal|Sergio Leone|Ennio Morricone|1984|5
jRxgXzk_L0s|Loca academia de policía;Police Academy|La marcha|Hugh Wilson|Robert Folk|1984|0
D7rjLQuW2nQ|RoboCop|Tema principal|Paul Verhoeven|Basil Poledouris|1987|10
LIHll86NbYk|El resplandor;The Shining|Tema principal|Stanley Kubrick|Wendy Carlos;Rachel Elkind|1980|10
6wz1xA5kxVI|Titanic|Hymn to the Sea|James Cameron|James Horner|1997|5
aMwSNDRP90o|Monstruos, S.A.;Monstruos;Monsters, Inc.|Tema principal|Pete Docter|Randy Newman|2001|0
LaI5jYU-sPw|El padrino;The Godfather|El vals|Francis Ford Coppola|Nino Rota|1972|0
biiEP6UnCPo|El golpe;The Sting|The Entertainer|George Roy Hill|Marvin Hamlisch;Scott Joplin|1973|0
m3zvVGJrTP8|Interstellar|No Time for Caution|Christopher Nolan|Hans Zimmer|2014|75`;
const GAMEDATA=`uhscMsBhNhw|Super Mario Bros.;Super Mario;Mario Bros.;Mario|Tema principal|Nintendo|Koji Kondo|1985|0
GBSUhtu8AjQ|Tetris|Tema A de Game Boy|Nintendo;Alekséi Pázhitnov|Hirokazu Tanaka|1989|0
cGufy1PAeTU|The Legend of Zelda;Zelda|Tema principal|Nintendo|Koji Kondo|1986|0
Y-I_Y9agnUc|Zelda: Ocarina of Time;The Legend of Zelda: Ocarina of Time;Ocarina of Time;The Legend of Zelda;Zelda|Lost Woods|Nintendo|Koji Kondo|1998|0
0hEYvdMoF2g|Zelda: Ocarina of Time;The Legend of Zelda: Ocarina of Time;Ocarina of Time;The Legend of Zelda;Zelda|Gerudo Valley|Nintendo|Koji Kondo|1998|5
NdJQopRuH1E|Pokémon Rojo y Azul;Pokémon Rojo;Pokémon Azul;Pokémon|Tema de apertura|Game Freak;Nintendo|Junichi Masuda|1996|0
G-i8HYi1QH0|Sonic the Hedgehog;Sonic|Green Hill Zone|Sega|Masato Nakamura|1991|0
hYxlqTpZ-24|Sonic the Hedgehog 3;Sonic 3;Sonic|Ice Cap Zone|Sega|Jun Senoue;Brad Buxer|1994|10
S0T1mLxvp88|Street Fighter II;Street Fighter|Tema de Guile|Capcom|Yoko Shimomura|1991|0
Sr1bLLvsbh0|Mortal Kombat|Techno Syndrome|Midway|The Immortals|1992|0
f-bq0JyVUJ4|Donkey Kong Country;Donkey Kong|Gang-Plank Galleon|Rare;Nintendo|David Wise|1994|0
WJRoRt155mA|Mega Man 2;Mega Man|El castillo del Dr. Wily|Capcom|Takashi Tateishi|1988|0
zkZGFNCS6iQ|Final Fantasy VII|One-Winged Angel|Square Enix;Square|Nobuo Uematsu|1997|0
DOZLSho2o-M|Halo;Halo: Combat Evolved|Tema principal|Bungie|Martin O'Donnell;Michael Salvatori|2001|0
813-3iL5OsE|Skyrim;The Elder Scrolls V: Skyrim;The Elder Scrolls|Dragonborn|Bethesda|Jeremy Soule|2011|0
xIQrC4CerB8|Minecraft|Sweden|Mojang|C418|2011|0
0FCvzsVlXpQ|Undertale|Megalovania|Toby Fox|Toby Fox|2015|0
Y2UOwvUQ8L0|The Last of Us;The Last of Us Part I|Tema principal|Naughty Dog|Gustavo Santaolalla|2013|20
H6udjKIojoE|God of War|Tema principal|Santa Monica Studio;Santa Monica|Bear McCreary|2018|10
L0AykH20X3Q|Red Dead Redemption 2;Red Dead 2|Unshaken|Rockstar Games;Rockstar|D'Angelo;Daniel Lanois|2018|20
W4VTq0sa9yg|GTA: San Andreas;Grand Theft Auto: San Andreas;San Andreas|Tema principal|Rockstar Games;Rockstar|Michael Hunter|2004|0
t9d8GprMleU|GTA: Vice City;Grand Theft Auto: Vice City;Vice City|Tema principal|Rockstar Games;Rockstar|Lex Horton|2002|0
93TW692tQb8|GTA IV;Grand Theft Auto IV|Soviet Connection|Rockstar Games;Rockstar|Michael Hunter|2008|0
Y6ljFaKRTrI|Portal|Still Alive|Valve|Jonathan Coulton;Ellen McLain|2007|5
BSsfjHCFosw|Doom|At Doom's Gate|id Software|Bobby Prince|1993|0
QHRuTYtSbJQ|Doom (2016)|BFG Division|id Software|Mick Gordon|2016|28
1O_GWd0YLgo|Tomb Raider|Tema principal|Core Design;Eidos|Nathan McCree|1996|0
FSVHx23ByhM|Assassin's Creed II;Assassin's Creed|Ezio's Family|Ubisoft|Jesper Kyd|2009|10
kgcq_ZtqbO0|Uncharted: El tesoro de Drake;Uncharted|Nate's Theme|Naughty Dog|Greg Edmonson|2007|0
yL4CcNvBUuU|Crash Bandicoot;Crash|Tema principal|Naughty Dog|Josh Mancell|1996|0
gMzJqPRWq2M|The Secret of Monkey Island;Monkey Island;El secreto de Monkey Island|Tema principal|LucasArts;Lucasfilm Games|Michael Land|1990|10
2Zl6Pt2wl70|Pac-Man;Comecocos|Música de inicio|Namco|Toshio Kai|1980|0
2qvAxPqy2wA|Wii Sports|Tema principal|Nintendo|Kazumi Totaka|2006|0
FIgj3pca-Gs|Mario Kart Wii;Mario Kart|Centro Cocomercial|Nintendo|Ryo Nagamatsu;Asuka Ota|2008|0
Ca7ewkwSYb8|Super Mario Sunshine;Mario Sunshine|Plaza Delfino|Nintendo|Koji Kondo;Shinobu Tanaka|2002|0
zeKE0NHUtUw|Super Smash Bros. Brawl;Super Smash Bros.;Smash Bros.|Tema principal|Nintendo;Sora|Nobuo Uematsu|2008|0
jdbbFb281UA|Kirby's Dream Land;Kirby|Green Greens|HAL Laboratory;HAL;Nintendo|Jun Ishikawa|1992|0
43SfJem13jQ|Plants vs. Zombies;Plantas contra zombis;Plantas vs. zombis|Grasswalk|PopCap|Laura Shigihara|2009|0
kNVahprNwdA|Fortnite|Tema original|Epic Games;Epic|Rom Di Prisco|2017|0
fmI_Ndrxy14|League of Legends;LoL|Warriors|Riot Games;Riot|Imagine Dragons|2009|50
JhKyKEDxo8Q|Geometry Dash|Stereo Madness|RobTop|ForeverBound|2013|0
l18A5BOTlzE|Five Nights at Freddy's;FNAF|Five Nights at Freddy's|Scott Cawthon|The Living Tombstone|2014|40
5NS5EaYy8wI|Kingdom Hearts|Dearly Beloved|Square Enix;Square;Disney|Yoko Shimomura|2002|5
KBP1zYwBzOE|Elden Ring|Tema principal|FromSoftware|Tsukasa Saitoh|2022|20
2TE534CCpkc|World of Warcraft;WoW|Tema principal|Blizzard|Jason Hayes|2004|0
Q2evIg-aYw8|Diablo|Tristram|Blizzard|Matt Uelmen|1996|0
KF32DRg9opA|DuckTales;Patoaventuras|La Luna|Capcom|Hiroshige Tonomura|1989|0
Bz4l9_bzfZM|FIFA 98;FIFA: Rumbo al Mundial 98;FIFA|Song 2|EA Sports;Electronic Arts;EA|Blur|1997|0
H_G-kvMxg3Y|Subway Surfers|Tema principal|Kiloo|SYBO|2012|0
5GUiNoIm0E4|The Witcher 3: Wild Hunt;The Witcher 3;The Witcher|Kaer Morhen|CD Projekt Red;CD Projekt|Marcin Przybyłowicz|2015|10
6YmUufemZSM|Fallout 4;Fallout|Tema principal|Bethesda|Inon Zur|2015|0
EEYMlUVKmyE|Genshin Impact|Tema principal|miHoYo;HoYoverse|Yu-Peng Chen|2020|0
9Vdv01LsnQM|Hollow Knight|Dirtmouth|Team Cherry|Christopher Larkin|2017|20`;
// temas instrumentales que ya estaban en la lista de películas, y el segundo en el que empiezan
const FILMSTART={enuOArEfqGo:4,_D0ZQPqeJkk:0,"-bzWSJG93P8":0,"D8zlUUrFK-M":48,IgQGqTvd29c:3,wtHra9tFISY:0,"27mB8verLK8":0,UDVtMYqUAyw:40,RxabLA7UQ9k:100,Vcb3GtiMWG0:60,ioE_O7Lm0I4:0,"8a-HfNE3EIo":12,"5D4yTc64WHI":10,jtkcM7lerFM:3,XAYhNHhxN0A:0};
