const TW="Tachiwaza · in piedi",SW="Suwariwaza · in ginocchio",UW="Ushirowaza · presa da dietro",HW="Hanmihantachiwaza · uke in piedi, tori in ginocchio",EP="Esercizi preparatori";
const RAW=[
["6k","6° kyū",20,"Minimo 20 ore di allenamento, 2 mesi dall’iscrizione","A corollario si raccomanda di imparare le modalità formali di ricevimento del diploma di passaggio di grado.",[[EP,"p","seiza|seduti con le gambe piegate sotto le anche;rei|saluto: onegaishimasu (iniziale), dōmo arigatō gozaimashita (finale);kokyū|forme base di respirazione;kokyū awase|armonizzazione del respiro a coppie o in gruppo;ikkyō undō|esercizio di ikkyō;aikitaisō|ginnastica propedeutica specifica;ukemi|cadute: avanti (mae ukemi) e indietro (ushiro ukemi);ashisabaki|movimenti dei piedi"],[TW,"w","katatetori aihanmi: ikkyō *, shihōnage *, uchikaitensankyō *, kotegaeshi, iriminage"]]],
["5k","5° kyū",20,"Minimo 20 ore di allenamento, 2 mesi dal conseguimento del 6° kyū","",[[EP,"p","shihō giri|movimento di taglio in quattro direzioni;gyaku ukemi|cadute incrociate: da guardia destra a guardia sinistra e viceversa;shikkō|camminata in ginocchio in kiza (punte dei piedi), avanti e indietro;ashisabaki|movimenti dei piedi"],[TW,"w","shōmenuchi: ikkyō *, iriminage, kotegaeshi;katatori: ikkyō *;katatetori: ikkyō *, shihōnage *, tenchinage, udekimenage *"],[SW,"w","katatetori aihanmi: ikkyō *, iriminage, kotegaeshi;ryōtetori: kokyū-hō"]]],
["4k","4° kyū",60,"Minimo 60 ore di allenamento, 3 mesi dal conseguimento del 5° kyū","Con il diploma di 4° kyū viene consegnato il libretto blu nazionale dell’Associazione, che sostituisce a tutti gli effetti quello verde.",[[EP,"p","happō giri|tagliare in otto direzioni;ikkyō kaiten|base;taisabaki di base in ginocchio|preparazione a suwariwaza"],[TW,"w","shōmenuchi: nikyō *, sankyō *, uchikaitensankyō *;yokomenuchi: shihōnage *, iriminage, kotegaeshi, udekimenage *;chūdantsuki: kotegaeshi, iriminage;katatetori: nikyō *, iriminage, kotegaeshi;katateryōtetori: kokyūnage;ryōtetori: ikkyō *, shihōnage *, tenchinage;katatori: nikyō *, sankyō *"],[SW,"w","shōmenuchi: ikkyō *, iriminage;katatetori: ikkyō *;katatori: ikkyō *"]]],
["3k","3° kyū",90,"Minimo 90 ore di allenamento, 4 mesi dal conseguimento del 4° kyū","",[[EP,"p","katatetori gyakuhanmi|movimenti in quattro direzioni;hitori keiko|movimenti delle tecniche base eseguiti da soli"],[TW,"w","shōmenuchi: yonkyō *, sotokaitennage *, udegarami;yokomenuchi: ikkyō *, nikyō *, kotegaeshi, sankyō *, uchikaitensankyō *;chūdantsuki: ikkyō *, nikyō *, sankyō *, uchikaitensankyō *, udegarami;katatetori: sankyō *, uchikaitensankyō *, uchikaitennage *, sotokaitennage *;katateryōtetori: ikkyō *, iriminage (jōdan e gedan), kotegaeshi, udekimenage *;ryōtetori: nikyō *, sankyō *, uchikaitensankyō *, iriminage, kotegaeshi, udekimenage *;katatori: yonkyō *, tenchinage;ryōkatatori: ikkyō *, nikyō *, sankyō *"],[SW,"w","shōmenuchi: nikyō *, sankyō *, kotegaeshi, sotokaitennage *;katatori: nikyō *, sankyō *"],[UW,"w","ryōtetori: ikkyō *, nikyō *, sankyō *, shihōnage *, kotegaeshi, iriminage"]]],
["2k","2° kyū",100,"Minimo 100 ore di allenamento, 4 mesi dal conseguimento del 3° kyū","",[[EP,"p","ashisabaki|i 14 movimenti dei piedi"],[TW,"w","shōmenuchi: gokyō (ura), hijikime osae *;yokomenuchi: yonkyō *, tenchinage, kokyūnage;chūdantsuki: yonkyō *, sotokaitennage *, hijikime osae *;jōdantsuki: ikkyō *, nikyō *, sankyō *, uchikaitensankyō *;katatetori: yonkyō *, hijikime osae *;katatori: uchikaitensankyō *;katateryōtetori: nikyō *, sankyō *, yonkyō *, uchikaitensankyō *, hijikime osae, shihōnage *, jūjigaraminage;ryōtetori: hijikime osae *, uchikaitennage *, sotokaitennage *;ryōkatatori: yonkyō *, iriminage, tenchinage (irimi e tenkan);munetori: ikkyō *, nikyō *, sankyō *, hijikime osae *;katatori menuchi: ikkyō *, nikyō *, sankyō *, yonkyō *"],[UW,"w","ryōtetori: yonkyō *, udekimenage, hijikime osae *, jūjigaraminage, kokyūnage, udegarami;ryōkatatori: ikkyō *, nikyō *, sankyō *"],[HW,"w","katatetori aihanmi: ikkyō *, iriminage, kotegaeshi"],[SW,"w","shōmenuchi: yonkyō *, gokyō, hijikime osae *;katatori: yonkyō *;ryōkatatori: ikkyō *, nikyō *, sankyō *, kokyū-hō"]]],
["1k","1° kyū",120,"Minimo 120 ore di allenamento, 5 mesi dal conseguimento del 2° kyū","",[[EP,"p","kokyū sōren|serie di esercizi di respirazione del mattino;tori fune e furutama|;ikkyō kaiten|le quattro forme"],[TW,"w","shōmenuchi: shihōnage *, kokyūnage, tenchinage, udekimenage;yokomenuchi: gokyō *, hijikime osae *, uchikaitennage, sotokaitennage;chūdantsuki: gokyō (ura), kokyūnage, shihōnage *, udekimenage;jōdantsuki: yonkyō *, gokyō (ura), hijikime osae *, shihōnage *, iriminage, kotegaeshi, udegarami;ryōtetori: kokyūnage, jūjigaraminage;ryōkatatori: kokyūnage, shihōnage;katatori menuchi: shihōnage *, iriminage, kotegaeshi, hijikime osae *, jūjigaraminage;munetori: shihōnage *, uchikaitensankyō *, iriminage;munetori menuchi: ikkyō *, nikyō *, sankyō *, yonkyō *, hijikime osae *, jūjigaraminage"],[UW,"w","ryōkatatori: iriminage, kotegaeshi, kokyūnage;katatetori kubishime: ikkyō *, nikyō *, sankyō *, hijikime osae *;ushiroeritori: ikkyō *, nikyō *, sankyō *, hijikime osae *"],[HW,"w","katatetori: ikkyō *, shihōnage *, uchikaitennage, sotokaitennage;ryōtetori: shihōnage *"],[SW,"w","shōmenuchi: jiyūwaza;ryōkatatori: yonkyō *, kokyūnage;katatori menuchi: iriminage, kotegaeshi, kokyū-hō;ryōtetori: kokyū-hō (variazioni)"]]],
["1d","1° dan · shodan",200,"Minimo 200 ore di allenamento, 12 mesi dal conseguimento del 1° kyū. Età minima 15 anni","Nei raduni ufficiali la Commissione osserva l’impegno negli esercizi di respirazione, seiza e tecniche, e il comportamento verso i compagni.",[["Programma","p","ashisabaki|vedi i 14 movimenti dei piedi;kokyū con jō e bokken|;Aikidō|tutte le tecniche di base degli esami kyū con le loro variazioni nelle prese: tachiwaza, ushirowaza, hanmihantachiwaza, suwariwaza;tsuki tantōdori jiyūwaza|;Aikiken|basi nell’uso del bokken, shihō giri con bokken;Aikijō|basi nell’uso del jō, movimento n° 1 da soli e ai-awase"]]],
["2d","2° dan · nidan",500,"Minimo 500 ore di allenamento, 2 anni dal conseguimento del 1° dan","",[["Programma","p","Aikidō|tutto il programma di shodan, con un chiaro e preciso miglioramento;futaridori|;shōmen tantōdori jiyūwaza|;tachidori|tecniche con la spada;jōdori|tecniche con il jō;Aikiken|yokomenuchi shihōnage n° 1-2-3 (omote e ura), ikkyō, nikyō, sankyō con bokken, attacchi e parate di base con bokken a coppie;Aikijō|movimento n° 1 forme A e B in-yō-awase"]]],
["3d","3° dan · sandan",600,"Minimo 600 ore di allenamento, 3 anni dal conseguimento del 2° dan","",[["Programma","p","Aikidō|tutto il programma di nidan, con un chiaro e preciso miglioramento;yokomen tantōdori jiyūwaza|;Aikijō|movimento n° 1 forme A e B kumijō, movimento n° 2"]]],
["4d","4° dan · yondan",800,"Minimo 800 ore di allenamento, 4 anni dal conseguimento del 3° dan","",[["Programma","p","Aikidō|tutto il programma di sandan, con un chiaro e preciso miglioramento"]]]];
const GR=RAW.map(([id,n,h,r,note,s],i)=>({id,n,h,r,note,i,s:s.map(([t,k,x])=>({t,k,p:k=="p"?x.split(";").map(y=>y.split("|")):x.split(";").map(y=>{const j=y.indexOf(":");return{a:y.slice(0,j).trim(),ts:y.slice(j+1).split(",").map(z=>z.trim().replace(/ \*/g," (omote e ura)"))}})}))}));
const CB=[];GR.forEach(g=>g.s.forEach(s=>s.k=="w"&&s.p.forEach(c=>c.ts.forEach(t=>CB.push({g:g.i,s:s.t,a:c.a,t,b:t.replace(/ \(.*\)/,"")})))));
const AS=[[1,"okuri ashi","una linea"],["2a","tsugi ashi","una linea"],["2b","okuri ashi + tsugi ashi","una linea"],["3a","grande tsugi ashi","una linea"],["3b","okuri ashi + grande tsugi ashi","una linea"],[4,"okuri ashi","due linee"],[5,"tsugi ashi","due linee"],[6,"okuri ashi + tsugi ashi","due linee"],[7,"okuri ashi + grande tsugi ashi","due linee"],[8,"cambio guardia con variazioni","altri movimenti"],[9,"orologio: 6 spostamenti da un punto centrale (comprende ushiro tenkan)","altri movimenti"],[10,"tenkan con variazioni","altri movimenti"],[11,"ayumi ashi","altri movimenti"],[12,"kaiten con variazioni","altri movimenti"],[13,"shikkō e ushiro shikkō","altri movimenti"],[14,"hanmi hantachi kaiten e tenkan","altri movimenti"]];
const GL=`keiko|allenamento|Abbigliamento
keikogi|abito da allenamento|Abbigliamento
obi|cintura|Abbigliamento
hakama|ampia gonna-pantalone, nera o blu scura, usata dalle cinture nere|Abbigliamento
tenugui|fazzoletto per asciugare il sudore|Abbigliamento
zōri|calzatura tradizionale|Abbigliamento
dōjō|luogo dove si pratica|Dōjō
shōmen|parete di fronte ai praticanti, dove è esposta la foto del Fondatore|Dōjō
tatami|stuoie su cui si pratica|Dōjō
ashi|piedi|Corpo
hara|ventre|Corpo
hiji|gomito|Corpo
hiza|ginocchio|Corpo
kata|spalla|Corpo
koshi|anche, bacino|Corpo
kote|polso|Corpo
kubi|collo|Corpo
men|testa, volto|Corpo
mune|petto|Corpo
te|mano|Corpo
ude|braccio|Corpo
katatetori aihanmi|presa al polso dello stesso lato (sinistra su sinistra o viceversa)|Prese
katatetori gyakuhanmi|presa al polso del lato opposto|Prese
katateryōtetori|presa con due mani su un polso (morotedori, ryōtemochi)|Prese
ryōtetori|presa ai due polsi|Prese
katatori|presa alla spalla|Prese
katatori menuchi|presa a una spalla e attacco di taglio alla testa|Prese
ryōkatatori|presa alle due spalle|Prese
munetori|presa al petto|Prese
munetori menuchi|presa al petto e attacco di taglio alla testa|Prese
ushiro ryōtetori|presa ai due polsi da dietro|Prese
ushiro ryōkatatori|presa alle due spalle da dietro|Prese
ushiro ryōhijitori|presa ai due gomiti da dietro|Prese
katatetori kubishime|presa a un polso e contemporaneo strangolamento|Prese
ushiroeritori|presa al bavero da dietro|Prese
shōmenuchi|colpo di taglio diritto alla testa, come un attacco di spada|Attacchi
yokomenuchi|colpo di taglio laterale, attacco diagonale di spada|Attacchi
chūdantsuki|pugno diretto al plesso solare|Attacchi
jōdantsuki|pugno diretto al viso|Attacchi
futaridori|attacco da due persone|Attacchi
ikkyō|ude osae, controllo del braccio|Tecniche
nikyō|kote mawashi, rotazione del polso|Tecniche
sankyō|kote hineri, torsione del polso|Tecniche
yonkyō|tekubi osae, controllo del polso|Tecniche
gokyō|ude nobashi, estensione del braccio|Tecniche
uchikaitensankyō|sankyō con rotazione interna|Tecniche
shihōnage|proiezione nelle quattro direzioni|Tecniche
kotegaeshi|rovesciamento del polso|Tecniche
iriminage|proiezione entrando|Tecniche
kokyūnage|proiezione con la forza del respiro|Tecniche
udegarami|leva con avvolgimento del braccio|Tecniche
hijikime osae|controllo con blocco del gomito|Tecniche
jūjigaraminage|proiezione con le braccia incrociate|Tecniche
sotokaitennage|proiezione con rotazione esterna|Tecniche
uchikaitennage|proiezione con rotazione interna|Tecniche
tenchinage|proiezione cielo-terra|Tecniche
udekimenage|proiezione con blocco del braccio|Tecniche
tachiwaza|uke e tori sono di fronte e in piedi|Allenamento
suwariwaza|uke e tori sono di fronte e in ginocchio|Allenamento
ushirowaza|uke afferra tori da dietro|Allenamento
hanmihantachiwaza|uke attacca in piedi, tori pratica in ginocchio|Allenamento
jiyūwaza|tori risponde agli attacchi con tecniche libere|Allenamento
tachidori|tecniche con la spada|Allenamento
jōdori|tecniche con il jō|Allenamento
tantōdori|tecniche con il tantō|Allenamento
tanren|la tecnica è eseguita mentre uke esercita un’adeguata resistenza|Allenamento
kinonagare|forma avanzata in cui le tecniche fluiscono sviluppando la corrente del ki|Allenamento
bokken|spada di legno (bokutō)|Armi
jō|bastone di legno|Armi
tantō|coltello di legno|Armi
kodachi|spada corta di legno|Armi
ai awase|armonizzazione del respiro per creare la corretta atmosfera della pratica|Vocaboli
gasshō|posizione a mani giunte davanti al petto|Vocaboli
hanmi|metà corpo, guardia tipica dell’aikidō|Vocaboli
hidari|sinistra|Vocaboli
migi|destra|Vocaboli
ki|energia fondamentale dell’Universo, energia vitale|Vocaboli
kiai|espressione sonora della propria energia vitale|Vocaboli
kiza|posizione in ginocchio puntando i piedi|Vocaboli
kokyū|respirazione|Vocaboli
kokyūryoku|forza della respirazione|Vocaboli
ma|intervallo di tempo e spazio|Vocaboli
ma-ai|giusta distanza|Vocaboli
metsuke|fissare un punto a terra o sull’orizzonte, per non essere catturati da uke|Vocaboli
misogi|purificazione|Vocaboli
mokusō|meditazione|Vocaboli
rei|saluto|Vocaboli
seiza|posizione in ginocchio|Vocaboli
sensei|Maestro, guida|Vocaboli
shikkō|camminata in ginocchio|Vocaboli
tanden|centro vitale: ka (inferiore), chū (mediano), jō (alto)|Vocaboli
taisabaki|spostamenti del corpo|Vocaboli
zanshin|corretta attitudine mentale al termine di una tecnica|Vocaboli
zazen|meditazione da seduti|Vocaboli
zafu|cuscino da meditazione|Vocaboli`.split("\n").map(l=>{const[t,m,c]=l.split("|");return{t,m,c}}).concat(["ichi","ni","san","shi (yon)","go","roku","shichi (nana)","hachi","kyū (ku)","jū"].map((t,i)=>({t,m:(i+1)+" ("+"一二三四五六七八九十"[i]+")",c:"Numeri"})));
const GM={};GL.forEach(x=>GM[x.t]=x.m);
const CO=["Abbigliamento","Dōjō","Corpo","Prese","Attacchi","Tecniche","Armi","Allenamento","Numeri","Vocaboli"];GL.sort((a,b)=>CO.indexOf(a.c)-CO.indexOf(b.c));
