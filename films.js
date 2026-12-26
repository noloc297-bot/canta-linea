// Una película por línea: id de YouTube | título y otros nombres válidos separados por ; | canción o tema | quién la dirige ; quién la canta o compone | año de estreno
const FILMDATA=`WNIPqafd4As|Titanic|My Heart Will Go On|James Cameron|Céline Dion;James Horner|1997
Fe93CLbHjxQ|Cazafantasmas;Los cazafantasmas;Ghostbusters|Ghostbusters|Ivan Reitman|Ray Parker Jr.|1984
siwpn14IE7E|Top Gun|Danger Zone|Tony Scott|Kenny Loggins|1986
Bx51eegLTY8|Top Gun|Take My Breath Away|Tony Scott|Berlin|1986
ltrMfT4Qz5Y|Footloose|Footloose|Herbert Ross|Kenny Loggins|1984
ILWSp0m9G2U|Flashdance|What a Feeling|Adrian Lyne|Irene Cara|1983
4BQLE_RrTSU|Dirty Dancing|(I've Had) The Time of My Life|Emile Ardolino|Bill Medley;Jennifer Warnes|1987
7oKPYe53h78|Grease|You're the One That I Want|Randal Kleiser|John Travolta;Olivia Newton-John|1978
CdqoNKCCt7A|El club de los cinco;The Breakfast Club|Don't You (Forget About Me)|John Hughes|Simple Minds|1985
Y0pdQU87dc8|Robin Hood, príncipe de los ladrones;Robin Hood|(Everything I Do) I Do It for You|Kevin Reynolds|Bryan Adams|1991
AMD2TwRvuoU|Batman Forever;Batman|Kiss from a Rose|Joel Schumacher|Seal|1995
3KFvoDDs0XM|Pretty Woman|Oh, Pretty Woman|Garry Marshall|Roy Orbison|1990
wBl2QGAIx1s|Regreso al futuro;Back to the Future|The Power of Love|Robert Zemeckis|Huey Lewis;Huey Lewis and the News|1985
qiiyq2xrSI0|Ghost;Ghost, más allá del amor|Unchained Melody|Jerry Zucker|The Righteous Brothers|1990
DeumyOzKqgI|Skyfall;James Bond;007|Skyfall|Sam Mendes|Adele|2012
8jzDnsjYv9A|Spectre;James Bond;007|Writing's on the Wall|Sam Mendes|Sam Smith|2015
BboMpayJomw|Sin tiempo para morir;No Time to Die;James Bond;007|No Time to Die|Cary Joji Fukunaga|Billie Eilish|2021
RgKAFK5djSk|Fast & Furious 7;Fast and Furious;A todo gas 7;A todo gas|See You Again|James Wan|Wiz Khalifa;Charlie Puth|2015
ZbZSe6N_BXs|Gru 2;Gru, mi villano favorito 2;Gru;Mi villano favorito|Happy|Pierre Coffin;Chris Renaud|Pharrell Williams|2013
bo_efYhYU2A|Ha nacido una estrella;A Star Is Born|Shallow|Bradley Cooper|Lady Gaga|2018
L0MK7qz13bU|Frozen;Frozen, el reino del hielo|Let It Go|Chris Buck;Jennifer Lee|Idina Menzel|2013
fPO76Jlnz6c|Mentes peligrosas;Dangerous Minds|Gangsta's Paradise|John N. Smith|Coolio|1995
fiBLgEx6svA|Men in Black;Hombres de negro|Men in Black|Barry Sonnenfeld|Will Smith|1997
GTWqwSNQCcg|La La Land;La ciudad de las estrellas|City of Stars|Damien Chazelle|Ryan Gosling;Emma Stone;Justin Hurwitz|2016
L_jWHffIx5E|Shrek|All Star|Andrew Adamson;Vicky Jenson|Smash Mouth|2001
JkK8g6FMEXE|Armageddon|I Don't Want to Miss a Thing|Michael Bay|Aerosmith|1998
49FB9hhoO6c|El club de la lucha;Fight Club|Where Is My Mind?|David Fincher|Pixies|1999
OiC1rgCPmUQ|Barbie|Dance the Night|Greta Gerwig|Dua Lipa|2023
cW8VLC9nnTo|Barbie|What Was I Made For?|Greta Gerwig|Billie Eilish|2023
ApXoWvfEYVU|Spider-Man: Un nuevo universo;Spider-Man;Spider-Verse;Into the Spider-Verse|Sunflower|Bob Persichetti;Peter Ramsey;Rodney Rothman|Post Malone;Swae Lee|2018
c6rP-YP4c5I|Zootrópolis;Zootopia|Try Everything|Byron Howard;Rich Moore|Shakira|2016
cPAbx5kgCJo|Vaiana;Moana|How Far I'll Go|Ron Clements;John Musker|Auli'i Cravalho;Lin-Manuel Miranda|2016
enuOArEfqGo|El bueno, el feo y el malo|Tema principal|Sergio Leone|Ennio Morricone|1966
_D0ZQPqeJkk|La guerra de las galaxias;Star Wars|Tema principal|George Lucas|John Williams|1977
-bzWSJG93P8|El Imperio contraataca;Star Wars;La guerra de las galaxias|La marcha imperial|Irvin Kershner|John Williams|1980
D8zlUUrFK-M|Parque Jurásico;Jurassic Park|Tema principal|Steven Spielberg|John Williams|1993
IgQGqTvd29c|En busca del arca perdida;Indiana Jones|La marcha de Indiana Jones|Steven Spielberg|John Williams|1981
wtHra9tFISY|Harry Potter y la piedra filosofal;Harry Potter|El tema de Hedwig|Chris Columbus|John Williams|2001
27mB8verLK8|Piratas del Caribe;La maldición de la Perla Negra|He's a Pirate|Gore Verbinski|Klaus Badelt;Hans Zimmer|2003
UDVtMYqUAyw|Interstellar|Tema principal|Christopher Nolan|Hans Zimmer|2014
RxabLA7UQ9k|Origen;Inception|Time|Christopher Nolan|Hans Zimmer|2010
Vcb3GtiMWG0|Gladiator;El gladiador|Now We Are Free|Ridley Scott|Hans Zimmer;Lisa Gerrard|2000
ioE_O7Lm0I4|Rocky|Gonna Fly Now|John G. Avildsen|Bill Conti|1976
btPJPFnesV4|Rocky III;Rocky 3;Rocky|Eye of the Tiger|Sylvester Stallone|Survivor|1982
8a-HfNE3EIo|Carros de fuego;Chariots of Fire|Tema principal|Hugh Hudson|Vangelis|1981
5D4yTc64WHI|El padrino;The Godfather|Tema de amor|Francis Ford Coppola|Nino Rota|1972
jtkcM7lerFM|Pulp Fiction|Misirlou|Quentin Tarantino|Dick Dale|1994
XAYhNHhxN0A|Misión imposible;Mission Impossible|Tema principal|Brian De Palma|Lalo Schifrin|1996
GibiNy4d4gc|El rey león;The Lion King|Circle of Life|Roger Allers;Rob Minkoff|Elton John;Carmen Twillie;Lebo M|1994
25QyCxVkXwQ|El rey león;The Lion King|Can You Feel the Love Tonight|Roger Allers;Rob Minkoff|Elton John|1994
GC_mV1IpjWA|La sirenita;The Little Mermaid|Under the Sea|Ron Clements;John Musker|Alan Menken;Samuel E. Wright|1989
fJ9rUzIMcZQ|Bohemian Rhapsody|Bohemian Rhapsody|Bryan Singer|Queen;Freddie Mercury|2018
x-PPybL6p9Q|Coco|Recuérdame|Lee Unkrich;Adrián Molina|Carlos Rivera|2017
CX11yw6YL1w|Deadpool 2;Deadpool|Ashes|David Leitch|Céline Dion|2018
3JWTaaS7LdU|El guardaespaldas;The Bodyguard|I Will Always Love You|Mick Jackson|Whitney Houston|1992
_Yhyp-_hX2s|8 millas;8 Mile|Lose Yourself|Curtis Hanson|Eminem|2002
fNFzfwLM72c|Fiebre del sábado noche;Saturday Night Fever|Stayin' Alive|John Badham|Bee Gees|1977
3wxyN3z9PL4|Maniquí;Mannequin|Nothing's Gonna Stop Us Now|Michael Gottlieb|Starship|1987
W1LsRShUPtY|Risky Business|Old Time Rock and Roll|Paul Brickman|Bob Seger|1983
UprcpdwuwCg|Escuadrón suicida;Suicide Squad|Heathens|David Ayer|Twenty One Pilots|2016
AJtDXIazrMo|Cincuenta sombras de Grey;50 sombras de Grey;Fifty Shades of Grey|Love Me Like You Do|Sam Taylor-Johnson|Ellie Goulding|2015
waU75jdUnYw|Cincuenta sombras de Grey;50 sombras de Grey;Fifty Shades of Grey|Earned It|Sam Taylor-Johnson|The Weeknd|2015
o_1aF54DO60|El gran Gatsby;The Great Gatsby|Young and Beautiful|Baz Luhrmann|Lana Del Rey|2013
RQa7SvVCdZk|Moulin Rouge|Lady Marmalade|Baz Luhrmann|Christina Aguilera;Lil' Kim;Mýa;Pink|2001
ru0K8uYEZWw|Trolls|Can't Stop the Feeling!|Mike Mitchell;Walt Dohrn|Justin Timberlake|2016
yebNIHKAC4A|KPop Demon Hunters;Las guerreras k-pop|Golden|Maggie Kang;Chris Appelhans|Huntrix;EJAE|2025
4z2DtNW79sQ|Philadelphia|Streets of Philadelphia|Jonathan Demme|Bruce Springsteen|1993
AuJrEBtmM1Q|Notting Hill|When You Say Nothing at All|Roger Michell|Ronan Keating|1999
CjxugyZCfuw|El gran showman;The Greatest Showman|This Is Me|Michael Gracey|Keala Settle|2017
JQbjS0_ZfJ0|Black Panther|All the Stars|Ryan Coogler|Kendrick Lamar;SZA|2018
TvnYmWpD_T8|Purple Rain|Purple Rain|Albert Magnoli|Prince|1984
y4C9jFyoK9I|Tacones lejanos|Piensa en mí|Pedro Almodóvar|Luz Casal|1991
BZwki_kLIn0|Volver|Volver|Pedro Almodóvar|Estrella Morente|2006
rr79KgMnICY|Campeones|Este es el momento|Javier Fesser|Coque Malla|2018
ss_JlmOQTw0|Torrente, el brazo tonto de la ley;Torrente|Apatrullando la ciudad|Santiago Segura|El Fary|1998`;
