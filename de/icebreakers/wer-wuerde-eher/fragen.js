/* Handgeschriebene Wer-würde-eher-Fragen. Alle Fragen sind original, fair und familienfreundlich:
   Auf wen gezeigt wird, kann stolz sein oder lachen — niemand wird bloßgestellt. */
const WerWuerdeEherData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    lustig: unpack(`
      Wer würde am ehesten den eigenen Geburtstag vergessen?
      Wer würde am ehesten im falschen Moment lachen müssen?
      Wer würde am ehesten mit Navi in der Hand falsch abbiegen?
      Wer würde am ehesten mit dem Hund reden wie mit einem Menschen?
      Wer würde am ehesten über die eigenen Füße stolpern?
      Wer würde am ehesten unter der Dusche ein ganzes Konzert geben?
      Wer würde am ehesten zurückwinken, obwohl jemand anderes gemeint war?
      Wer würde am ehesten beim selbst ausgesuchten Film einschlafen?
      Wer würde am ehesten das Nudelwasser anbrennen lassen?
      Wer würde am ehesten das Handy suchen, das in der Hand liegt?
      Wer würde am ehesten über den eigenen Witz lachen, bevor er fertig ist?
      Wer würde am ehesten etwas so gut verstecken, dass es nie wieder auftaucht?
      Wer würde am ehesten vor dem Spiegel eine Rede üben?
      Wer würde am ehesten bei einer Werbung Tränen in den Augen haben?
      Wer würde am ehesten vierzig Fotos vom selben Sonnenuntergang machen?
      Wer würde am ehesten einen ganzen Film durchreden?
      Wer würde am ehesten mit etwas völlig Albernem bekannt werden?
      Wer würde am ehesten ein Starrduell gegen eine Katze gewinnen?
      Wer würde am ehesten sich bei einem Möbelstück entschuldigen?
      Wer würde am ehesten im Restaurant immer dasselbe bestellen?
      Wer würde am ehesten im Zimmer stehen und den Grund dafür vergessen?
      Wer würde am ehesten das eigene Leben laut kommentieren?
      Wer würde am ehesten tanzen, wenn niemand hinschaut?
      Wer würde am ehesten sechs Wecker stellen und alle verschlafen?
      Wer würde am ehesten einem Eichhörnchen im Park einen Namen geben?
      Wer würde am ehesten beim Brettspiel die Regeln dreimal nachlesen?
      Wer würde am ehesten den Aufzug für ein einziges Stockwerk nehmen?
      Wer würde am ehesten beim Karaoke die falsche Strophe singen und weitermachen?
      Wer würde am ehesten Pizza mit Ananas bis zum Schluss verteidigen?
      Wer würde am ehesten einen ganzen Tag im Schlafanzug verbringen?
    `),
    arbeit: unpack(`
      Wer würde am ehesten eine E-Mail dreimal lesen, bevor sie rausgeht?
      Wer würde am ehesten im Meeting die beste Frage stellen?
      Wer würde am ehesten als Erstes im Büro sein?
      Wer würde am ehesten Kuchen für das ganze Team mitbringen?
      Wer würde am ehesten eine Tabelle für wirklich alles anlegen?
      Wer würde am ehesten im Videocall stummgeschaltet weiterreden?
      Wer würde am ehesten den Drucker wieder zum Laufen bringen?
      Wer würde am ehesten neuen Teammitgliedern alles in Ruhe zeigen?
      Wer würde am ehesten weit vor der Abgabefrist fertig sein?
      Wer würde am ehesten beim Brainstorming zehn Ideen auf einmal haben?
      Wer würde am ehesten am ersten Tag schon alle Namen kennen?
      Wer würde am ehesten die Kaffeemaschine pflegen, ohne dass jemand fragt?
      Wer würde am ehesten in der Mittagspause einen Spaziergang vorschlagen?
      Wer würde am ehesten das nächste Teamevent organisieren?
      Wer würde am ehesten Notizen machen, die alle haben wollen?
      Wer würde am ehesten den Beamer in einer Minute anschließen?
      Wer würde am ehesten im richtigen Moment ein Kompliment verteilen?
      Wer würde am ehesten den Schreibtisch blitzblank halten?
      Wer würde am ehesten eine Büropflanze groß und glücklich ziehen?
      Wer würde am ehesten freitags gute Laune im Team verbreiten?
      Wer würde am ehesten für alles ein Tastenkürzel kennen?
      Wer würde am ehesten im Call eine Katze auf der Tastatur haben?
      Wer würde am ehesten das Protokoll freiwillig übernehmen?
      Wer würde am ehesten den Snackvorrat des Teams verwalten?
      Wer würde am ehesten eine Präsentation mit perfekten Folien halten?
      Wer würde am ehesten allen einen neuen Kaffeetrick zeigen?
      Wer würde am ehesten ein Problem lösen, bevor es jemand bemerkt?
      Wer würde am ehesten dem Team liebevolle Spitznamen geben?
      Wer würde am ehesten bei der Firmenfeier zuerst tanzen?
      Wer würde am ehesten das WLAN mit einem Neustart retten?
    `),
    schule: unpack(`
      Wer würde am ehesten die Hausaufgaben schon in der Pause machen?
      Wer würde am ehesten die Lehrkraft zum Lachen bringen?
      Wer würde am ehesten ein Referat ganz ohne Karteikarten halten?
      Wer würde am ehesten allen anderen beim Lernen helfen?
      Wer würde am ehesten ein Maskottchen für die Klasse erfinden?
      Wer würde am ehesten beim Sportfest alle anderen anfeuern?
      Wer würde am ehesten ein Buch in einer einzigen Nacht durchlesen?
      Wer würde am ehesten die Tafel freiwillig wischen?
      Wer würde am ehesten den Stundenplan auswendig kennen?
      Wer würde am ehesten beim Klassenausflug den Weg finden?
      Wer würde am ehesten ein Matherätsel zum Spaß lösen?
      Wer würde am ehesten den Pausenhofrekord im Seilspringen halten?
      Wer würde am ehesten ein Theaterstück für die Klasse schreiben?
      Wer würde am ehesten jeden Geburtstag in der Klasse kennen?
      Wer würde am ehesten die beste Eselsbrücke erfinden?
      Wer würde am ehesten beim Experiment ganz vorne stehen wollen?
      Wer würde am ehesten das ordentlichste Heft der Klasse führen?
      Wer würde am ehesten die Klassensprecherwahl gewinnen?
      Wer würde am ehesten in der Bücherei ein zweites Zuhause finden?
      Wer würde am ehesten dem neuen Kind die ganze Schule zeigen?
      Wer würde am ehesten beim Quiz die letzte Frage richtig haben?
      Wer würde am ehesten ein Instrument für den Talentabend lernen?
      Wer würde am ehesten die lustigste Geschichte im Aufsatz schreiben?
      Wer würde am ehesten alle Hauptstädte Europas aufzählen können?
      Wer würde am ehesten beim Gruppenprojekt den Plan machen?
      Wer würde am ehesten den Schulgarten übernehmen?
      Wer würde am ehesten ein eigenes Pausenspiel erfinden?
      Wer würde am ehesten beim Vorlesen alle Stimmen nachmachen?
      Wer würde am ehesten zehn Minuten zu früh im Klassenzimmer sitzen?
      Wer würde am ehesten auf dem Klassenfoto blinzeln?
    `),
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = WerWuerdeEherData;
