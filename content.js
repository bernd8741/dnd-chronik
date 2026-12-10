/*
 * HIER ERWEITERST DU DEINE CHRONIK.
 * Eine Anleitung steht in README.md.
 * Keine echten Geheimnisse oder privaten Informationen in diese Datei schreiben:
 * Wer die öffentliche Website besucht, kann auch ihren Quelltext lesen.
 */
window.CHRONIK = {
  website: {
    title: "Die Chronik der vier Gefährten",
    tagline: "Vier Wege. Eine Geschichte."
  },

  characters: [
    {
      id: "murtagh",
      name: "Murtagh",
      role: "Der Waldweise",
      species: "Waldgnom",
      characterClass: "Druide · Stufe 2",
      age: "180 Jahre",
      height: "110 cm",
      sheet: {"ac":14,"hp":17,"speed":"9 m","abilities":{"STÄ":10,"GES":12,"KON":15,"INT":13,"WEI":17,"CHA":8},"features":["Zauberwirken","Tiergestalt","Wilder Gefährte","Heiler"]},
      image: "assets/characters/murtagh.webp",
      imageAlt: "Murtagh mit grauem Bart, runder Brille, spitzem Kräuterhut und Eichhörnchen",
      color: "sage",
      quote: "Wenn man ganz genau zuhört, hat sogar ein Eichhörnchen etwas zu sagen.",
      description: "Ein gutherziger, leicht schrulliger Druide aus einer abgelegenen Waldhütte. Trägt Brille, einen großen Kräuterhut und jede Menge Fläschchen. P-Nut, sein erstaunlich kluges Eichhörnchen, ist meist an seiner Seite.",
      specialties: ["Heilung", "Naturmagie", "Tiere"],
      backstory: [
            "Seit mehr als 150 Jahren lebte Murtagh in einer kleinen Hütte tief im Wald. Eine ganze Horde Eichhörnchen teilte sich den Ort mit ihm, plünderte seine Vorräte und brachte seine Kräuter durcheinander. Eines von ihnen fiel besonders auf: P-Nut, größer und deutlich klüger als die anderen.",
            "Um seine tierischen Mitbewohner endlich verstehen zu können, braute Murtagh einen Trank zum Sprechen mit Tieren. Die ernüchternde Erkenntnis: Die meisten Eichhörnchen dachten fast ausschließlich an Nüsse. P-Nut dagegen erwies sich als erstaunlich kenntnisreich, gab ungefragt Ratschläge und hasste ihren Namen.",
            "Schließlich verließ Murtagh seine vertraute Waldhütte. Er sucht eine äußerst seltene Zutat für ein geheimnisvolles Rezept. Worum es sich dabei genau handelt, behält er lieber für sich – P-Nut begleitet ihn auf seiner Reise."
      ],
      status: "portrait"
    },
    {
      id: "gamakichi",
      name: "Gamakichi",
      role: "Der Sternenmagier",
      species: "Grung",
      characterClass: "Magier · Stufe 2",
      age: "Nicht überliefert",
      height: "80 cm",
      sheet: {"ac":12,"hp":12,"speed":"7,5 m","abilities":{"STÄ":8,"GES":14,"KON":13,"INT":17,"WEI":13,"CHA":10},"features":["Zauberbuch","Rituale","Arkane Erholung"]},
      image: "assets/characters/gamakichi.webp",
      imageAlt: "Gamakichi, rosafarbener Grung-Magier mit violettem Sternenhut, Zauberstab mit violetter Kristallkugel und schwarzem Raben",
      color: "violet",
      quote: "Die Welt ist groß. Selbst wenn man nur achtzig Zentimeter misst.",
      description: "Ein rosafarbener Grung mit großen Augen, violettblauer Sternenrobe und spitzem Zauberhut. Ein schwarzer Rabe begleitet ihn. Wissbegierig, magisch begabt und fasziniert von verbotenen Geheimnissen.",
      specialties: ["Arkane Magie", "Wissen", "Zauberbuch"],
      backstory: [
            "Gamakichi ist ein außergewöhnlicher Grung: Seine rosafarbene Haut macht ihn in seiner Heimat zu einer Besonderheit. Er verließ seinen Sumpf, um Magie zu erlernen, mit der er seine Heimat vor dem Austrocknen bewahren kann.",
            "Neben diesem Ziel locken ihn Ruhm und Ehre. Als gelehriger Magier führt er ein Zauberbuch mit sich und interessiert sich besonders für Nekromantie. Ein schwarzer Rabe ist sein magischer Vertrauter."
      ],
      status: "portrait"
    },
    {
      id: "heela",
      name: "Heela",
      role: "Die Unbeugsame",
      species: "Zwergin",
      characterClass: "Barbarin · Stufe 2",
      age: "135 Jahre",
      height: "120 cm",
      sheet: {"ac":13,"hp":29,"speed":"9 m","abilities":{"STÄ":15,"GES":13,"KON":14,"INT":8,"WEI":12,"CHA":10},"features":["Kampfrausch","Gefahrengespür","Rücksichtsloser Angriff"]},
      image: "assets/characters/heela.webp",
      imageAlt: "Heela, rothaarige Zwergin mit Fellrüstung und Streitaxt zwischen ihren Schafen am Gebirgshof",
      color: "ember",
      quote: "Bei meinen Schafen hört der Spaß auf.",
      description: "Kräftige Zwergin mit wilder feuerroter Haarmähne und stechend grünen Augen. Aufgewachsen auf einem Bergbauernhof im Alptal. Schafhüten beruhigt sie – Banditen haben eher die gegenteilige Wirkung.",
      specialties: ["Kampfrausch", "Nahkampf", "Zähigkeit"],
      backstory: [
            "Heela wuchs auf einem zwergischen Bergbauernhof im Dorf Alptal auf. Schon früh hatte sie mit ihrer Wut zu kämpfen. Die harte Hofarbeit sollte helfen, doch erst beim Hüten der sanftmütigen Schafe fand sie wirkliche Ruhe. Auf den Feldern half sie mit der Sichel; abends kochte sie für ihre Familie deftige Eintöpfe.",
            "Dann besetzten Banditen den Bergpass, blockierten die Handelswege und plünderten die Höfe. Als sie auch noch Heelas geliebte Schafe stehlen wollten, war es mit ihrer Geduld vorbei. Mit Langschwert und Schild schlug sie die Angreifer in die Flucht.",
            "Heela erkannte, dass ihr Kampfrausch auch eine Waffe sein konnte. Nun zieht sie als Abenteurerin los: Sie möchte Kriegerin werden und einen Weg finden, den Bergpass endgültig von den Banditen zu befreien."
      ],
      status: "portrait"
    },
    {
      id: "asphodel",
      name: "Asphodel",
      role: "Der Schatten",
      species: "Tiefling",
      characterClass: "Schurke · Stufe 2",
      age: "666 Jahre",
      height: "192 cm",
      sheet: {"ac":13,"hp":13,"speed":"9 m","abilities":{"STÄ":14,"GES":16,"KON":11,"INT":13,"WEI":8,"CHA":13},"features":["Hinterhältiger Angriff","Listige Aktion","Waffenmeisterschaft"]},
      image: "assets/characters/asphodel.webp",
      imageAlt: "Asphodel, maskierter Tiefling-Schurke mit goldener Maske und dunkler Kleidung",
      color: "steel",
      quote: "Nicht jeder Weg muss im Licht liegen.",
      description: "Ein hochgewachsener Tiefling-Schurke mit grauer Haut, roten Augen, einer markanten goldenen Maske und einem dunklen Umhang. Seine Stärken liegen in Heimlichkeit und Fingerfertigkeit.",
      specialties: ["Heimlichkeit", "Geschick", "Sneak Attack"],
      backstory: [
        "Asphodel ist ein geheimnisvoller Tiefling, der durch die Welt zieht. Er trägt eine auffällige goldene Maske und hält sich über seine Vergangenheit bedeckt. Über seinen wahren Namen spricht er nicht.",
        "Als Schurke ist er mit den Schattenseiten des Lebens vertraut. Er verlässt sich auf Geschick, Heimlichkeit und Täuschung, bleibt meist höflich und verschwiegen – und verliert seinen eigenen Vorteil nur selten aus den Augen."
      ],
      status: "portrait"
    }
  ],

  // Neues Kapitel: den letzten { ... }-Block kopieren, dann Texte und Bild ändern.
  // image: Titelbild unter assets/chapters/<id>/cover.webp
  // audio: Pfad zur freigegebenen MP3 oder null, z.B. assets/chapters/<id>/erzaehlung.mp3
  // images: zusätzliche Szenenbilder als [{src: "assets/chapters/<id>/szene-01.webp", alt: "...", caption: "..."}]
  // Bilder und Hörfassungen nur für freigegebene Kapitel veröffentlichen.
  // Datum: "YYYY-MM-DD" oder null, solange die Session noch nicht stattgefunden hat.
  // time: z.B. "19:30" (optional); session: z.B. "Session 2"; inWorldDate: Spielweltdatum.
  chapters: [
    {
      id: "prolog",
      label: "Prolog",
      title: "Eine Hütte unter alten Bäumen",
      subtitle: "Wo die Geschichte des Druiden Murtagh beginnt.",
      date: null,
      time: null,
      dateLabel: "Vor Beginn der Kampagne",
      session: "Vorgeschichte",
      inWorldDate: "Nicht überliefert",
      location: "Eine abgelegene Waldhütte",
      image: "assets/chapters/prolog/cover.webp",
      imageAlt: "Moosbedeckte Waldhütte im warmen Abendlicht",
      audio: "assets/chapters/prolog/erzaehlung.mp3",
      images: [],
      state: "story",
      summary: "Ein Druide, ein Wald voller Eichhörnchen und eine Reise ins Ungewisse.",
      paragraphs: [
        "Seit mehr als 150 Jahren lebte Murtagh in einer kleinen Hütte tief im Wald. Seine Mitbewohner waren Eichhörnchen, die zuverlässig seine Vorräte plünderten, Kräuter durcheinanderbrachten und grundsätzlich keine Miete bezahlten.",
        "Eines der Tiere war anders: größer als die übrigen, auffallend klug und seit Jahrzehnten unzertrennlich von Murtagh. Er nannte es P-Nut. Dass P-Nut diesen Namen verabscheute, ahnte er damals noch nicht.",
        "Als Murtagh schließlich einen Trank braute, mit dem er Tiere verstehen konnte, erfuhr er vor allem eines: Eichhörnchen reden erschreckend viel über Nüsse. Nur P-Nut überraschte ihn mit klugen, wenn auch meist ungefragten Ratschlägen.",
        "Irgendwann packte Murtagh seine Kräuter, seinen Honig und seine wenigen Habseligkeiten zusammen. Er musste eine seltene Zutat für ein geheimnisvolles Rezept finden. Wohin die Reise ihn führen würde, wusste er noch nicht – aber P-Nut hatte wie immer eine Meinung dazu."
      ]
    },
    {
      id: "auftakt",
      label: "Auftakt",
      title: "Vier Wege, eine Begegnung",
      subtitle: "Vier Wege. Eine Begegnung. Ein ungeschriebenes Schicksal.",
      date: null,
      time: null,
      dateLabel: "Vor der ersten Spielsitzung",
      session: "Vorgeschichte",
      inWorldDate: "Nicht überliefert",
      location: "Eine Taverne · Name und Ort noch unbekannt",
      image: "assets/chapters/kapitel-01/cover.webp",
      imageAlt: "Die vier Gefährten am Tisch einer warm beleuchteten Taverne: Asphodel, Gamakichi mit Raben, Murtagh mit P-Nut und Heela",
      audio: null,
      images: [],
      state: "story",
      summary: "Vier Fremde finden unabhängig voneinander ihren Weg in dieselbe Taverne – hier beginnt die Geschichte der vier Gefährten.",
      paragraphs: [
        "Manchmal beginnen die größten Geschichten nicht mit einer Schlacht, einer Prophezeiung oder einem heldenhaften Entschluss.",
        "Manchmal beginnen sie einfach in einer Taverne.",
        "Vier Fremde, jeder mit seiner eigenen Vergangenheit, seinen eigenen Zielen und Gründen, unterwegs zu sein. Ihre Wege führten sie unabhängig voneinander an denselben Ort.",
        "Ein Zufall? Vielleicht.",
        "Noch ahnte keiner von ihnen, dass aus vier einzelnen Wegen bald ein gemeinsamer werden sollte.",
        "**Ich bin Murtagh, ein einfacher Waldgnom, und dies ist die Geschichte von vier ungewöhnlichen Gefährten.**",
        "Was uns erwartet, weiß ich nicht.",
        "Aber eines weiß ich gewiss: **Jede Geschichte muss irgendwo beginnen. Und unsere beginnt hier.**"
      ]

    },
    {
      "id": "kapitel-01",
      "label": "Kapitel I",
      "title": "Das versiegte Wunder",
      "subtitle": "Aus Murtaghs Reisetagebuch",
      "date": null,
      "time": null,
      "dateLabel": "Erste Spielsitzung · Datum nicht überliefert",
      "session": "Session 1",
      "inWorldDate": "Nicht überliefert",
      "location": "Wunderquell und Umgebung · Faerûn",
      "image": "assets/chapters/kapitel-01/cover.webp",
      "imageAlt": "Die vier Gefährten begegnen sich in der Taverne",
      "audio": null,
      "images": [
        {
          "src": "assets/chapters/kapitel-01/szene-01-kutschenueberfall.webp",
          "alt": "Der erste Kampf: Esthon Kutscher und die Kobolde",
          "caption": "Der Kutschenüberfall",
          "afterParagraph": 13
        },
        {
          "src": "assets/chapters/kapitel-01/szene-02-wunderquell.webp",
          "alt": "Die vier Gefährten betreten Wunderquell von hinten durch das Stadttor",
          "caption": "Ankunft in Wunderquell",
          "afterParagraph": 23
        },
        {
          "src": "assets/chapters/kapitel-01/szene-03-versiegende-quelle.webp",
          "alt": "Murtagh untersucht die nahezu trockene Wunderquelle",
          "caption": "Die versiegende Quelle",
          "afterParagraph": 36
        },
        {
          "src": "assets/chapters/kapitel-01/szene-04-heela-im-becken.webp",
          "alt": "Heela prüft das beinahe leere Quellbecken",
          "caption": "Heela im Quellbecken",
          "afterParagraph": 41
        },
        {
          "src": "assets/chapters/kapitel-01/szene-05-hoehle.webp",
          "alt": "Die Gefährten entdecken den Höhleneingang mit gerissenem Seil",
          "caption": "Der Höhleneingang",
          "afterParagraph": 44
        },
        {
          "src": "assets/chapters/kapitel-01/szene-06-koboldkampf.webp",
          "alt": "Heela und Asphodel kämpfen mit Kobolden vor den Gefängnisgittern",
          "caption": "Kampf im Koboldgefängnis",
          "afterParagraph": 47
        },
        {
          "src": "assets/chapters/kapitel-01/szene-07-ashauch-krank.webp",
          "alt": "Die kranke Drachin Ashauch in ihrer Höhle",
          "caption": "Ashauch, die Herrin der Höhle",
          "afterParagraph": 56
        },
        {
          "src": "assets/chapters/kapitel-01/szene-08-ashauch-geheilt.webp",
          "alt": "Die vier Gefährten und Deltrana vor der geheilten Drachin in der Quelle",
          "caption": "Das Wunder kehrt zurück",
          "afterParagraph": 78
        }
      ],
      "state": "story",
      "summary": "Eine versiegende Heilquelle, rätselhafte Kobolde und das Geheimnis der Drachin Ashauch.",
      "paragraphs": [
        "Man sagt, die größten Abenteuer beginnen mit einer Prophezeiung oder einem heldenhaften Entschluss. Meines begann mit schlechtem Wetter und drei ausgesprochen ungewöhnlichen Reisegefährten.",
        "Da waren Heela, eine rothaarige Zwergin mit beeindruckender Axt, Gamakichi, ein rosafarbener Froschmagier mit Sternenhut, und Asphodel, ein hochgewachsener Tiefling, dessen Gesicht hinter einer goldenen Maske verborgen lag.",
        "Und dann war da natürlich ich: Murtagh, Waldgnom, Druide und stolzer Begleiter eines äußerst eigensinnigen Eichhörnchens namens P-Nut.",
        "Unsere Wege hatten sich zufällig gekreuzt. Nun reisten wir gemeinsam nach Wunderquell, einem abgelegenen Dorf, das für seine wundersame Heilquelle bekannt war.",
        "Der Legende nach hatte einst ein krankes Mädchen nach einer Vision die Quelle entdeckt und darin Heilung gefunden. Seither pilgerten Menschen aus aller Welt dorthin. Angeblich konnte das Wasser sogar Flüche brechen und verlorene Gliedmaßen nachwachsen lassen.",
        "Anlässlich des bevorstehenden Festes der ersten Quelle herrschte besonders reger Reiseverkehr.",
        "Doch zunächst führte unser Weg durch einen dichten, vom Regen durchweichten Wald.",
        "Gerade als ich einige interessante Kräuter am Wegesrand untersuchte, durchbrach ein lautes Krachen die Stille.",
        "Vor uns lag eine umgestürzte Kutsche. Daneben ein alter Mann, umringt von vier bedrohlichen Kobolden.",
        "Zwischen den verstreuten Waren entdeckte ich gewaltige Kürbisse.",
        "Ich hatte schon Eichhörnchen erlebt, die wegen einer einzigen Nuss handgreiflich wurden.",
        "Aber Kobolde, die einen Gemüsehändler überfielen?",
        "Das war selbst mir neu.",
        "Und so begann unser erstes gemeinsames Abenteuer.",
        "Was folgte, war unser erster gemeinsamer Kampf.",
        "Asphodel bewies eindrucksvoll, wie geschickt er mit seinen Dolchen umgehen konnte. Einer der Kobolde verlor durch seine Klinge sein Leben – ein weiterer musste durch Heelas Axt sogar seinen Kopf lassen.",
        "Die Zwergin kämpfte mit einer Wut, die selbst ein aufgebrachtes Wildschwein beeindruckt hätte.",
        "Allerdings blieb auch sie nicht unverletzt. Mit einem heilenden Wort konnte ich ihre Wunden lindern.",
        "Nachdem die Gefahr vorüber war, halfen wir dem alten Kutscher, seinen Wagen wieder aufzurichten.",
        "Sein Name war Esthon. Esthon Kutscher. Er transportierte Gemüse für das bevorstehende Fest nach Wunderquell.",
        "Er erzählte uns, dass Kobolde gelegentlich Werkzeuge stahlen, sich aber normalerweise nicht für Lebensmittel interessierten. Warum sie ausgerechnet seine riesigen Kürbisse wollten, konnte er sich nicht erklären.",
        "Noch rätselhafter war eine blaue, leicht faulige Schuppe drakonischen Ursprungs, die wir fanden und die Gamakichi an sich nahm.",
        "Esthon versuchte unterdessen, mit Heela zu flirten. Dass der alte Herr dabei deutlich nach Schaf roch, verlieh der Sache eine gewisse Komik.",
        "Schließlich erreichten wir Wunderquell.",
        "Vor dem Stadttor herrschte ein unglaubliches Gedränge. Händler, Pilger und Kranke strömten in das überraschend wohlhabende Dorf. Drei Stadtwachen versuchten verzweifelt, Ordnung zu schaffen.",
        "Doch die Aufregung hatte einen besonderen Grund.",
        "**Die berühmte Heilquelle war geschlossen.**",
        "Ein Kranker beklagte sich darüber, dass seine Schmerzen immer wiederkehrten und er nun nicht einmal mehr zur Quelle durfte.",
        "„Das klingt ja eher nach einer Pflasterquelle als nach einer Heilquelle“, bemerkte ich.",
        "Die Wachen bestätigten die Schließung, wussten jedoch nichts über deren Ursache. Die Priesterschaft hatte sie angeordnet.",
        "Also beschlossen wir, im Tempel nachzufragen.",
        "Ich ahnte bereits, dass hinter diesem versiegenden Wunder mehr steckte als ein gewöhnliches Wasserproblem.",
        "Im Tempel von Wunderquell erwartete uns ein prächtiger Innenhof. Besonders beeindruckte mich die große goldene Statue eines jungen Mädchens. War dies wohl jenes Kind, das einst die wundersame Quelle entdeckt hatte?",
        "Eine Priesterin namens Deltrana Düsterholz führte uns in den Haupttempel. Nachdem sie sich vergewissert hatte, dass niemand mithörte, offenbarte sie uns das Geheimnis.",
        "Seit Tagen versiegte die Quelle immer weiter. Kleine Gestalten in grünen Mänteln waren in ihrer Nähe gesichtet worden. Dazu kamen Diebstähle und verschwundene Dorfbewohner. Sogar der Tempeldiener Thoralf und der Sohn des Wirts waren verschwunden.",
        "Für die Aufklärung bot uns Deltrana dreihundert Goldmünzen.",
        "Eine stattliche Summe! Doch mich beschäftigte vor allem die Frage, was mit dem heilenden Wasser geschehen war.",
        "Also untersuchte ich die Quelle. Ich prüfte ihre natürlichen Eigenschaften und wirkte einen Zauber, um verborgene Magie aufzuspüren.",
        "Nichts.",
        "Nicht die geringste Auffälligkeit.",
        "Eine Quelle, die angeblich Gliedmaßen nachwachsen lassen konnte, und ausgerechnet ein Druide fand nichts Besonderes daran!",
        "Heela untersuchte das fast leere Becken auf ihre eigene, etwas direktere Weise: Sie sprang kurzerhand hinein.",
        "Immerhin fanden wir schließlich etwas Brauchbares: Fußspuren kleiner Kreaturen und deutliche Schleifspuren, die in Richtung einer Felswand führten.",
        "Gamakichi schickte seinen schwarzen Raben zur Erkundung voraus. Hoch oben entdeckte der Vogel zwei Felsplateaus, ein zerrissenes Seil und einen kleinen Höhleneingang.",
        "Die Spur führte also unter die Erde.",
        "Und ich hatte das ungute Gefühl, dass wir dort mehr finden würden als ein paar durstige Kobolde.",
        "Der Höhleneingang führte uns tief ins Innere des Felsens. Und wie sich herausstellte, waren wir nicht allein.",
        "Vier Kobolde erwarteten uns dort. Hinter Gittern entdeckten wir außerdem zwei Gefangene.",
        "Asphodel verlor keine Zeit und griff den Koboldhäuptling an. Heela hingegen geriet in einen gewaltigen Kampfrausch und enthauptete einen der Angreifer mit ihrer Axt.",
        "Ich hatte schon wütende Dachse erlebt, aber selbst die hätten bei diesem Anblick wohl freiwillig das Weite gesucht.",
        "Die verbliebenen Kobolde schienen ähnlich zu denken.",
        "„Wir geben auf! Bitte nicht!“",
        "Wir sperrten zwei von ihnen in die Gefängniszelle und befreiten die Gefangenen: einen Buchmacher aus Wunderquell und den vermissten Sohn des Wirts. Nachdem wir sie bewaffnet hatten, begleiteten sie uns.",
        "Einer der Kobolde berichtete von seiner Herrin namens Ashauch und bot an, uns zu ihr zu führen. Asphodel hielt ihm vorsichtshalber eine Klinge an die Kehle.",
        "Ein ausgesprochen überzeugendes Argument für ehrliche Wegbeschreibungen.",
        "Je tiefer wir vordrangen, desto unerträglicher wurde der Gestank. Ein Bach floss durch die Höhle, und schließlich hörten wir, wie jemand Wasser über etwas Großes schüttete.",
        "Dann sahen wir sie.",
        "Eine gewaltige Drachin.",
        "Ihre grün-blauen Schuppen lagen teilweise ausgefallen auf dem Boden. Ihr Körper war sichtbar von einer schrecklichen Krankheit gezeichnet. Neben ihr stand der verschwundene Tempeldiener Thoralf und goss Wasser über ihre Haut.",
        "Ashauch erzählte uns von einem Hexenmeister namens Valakar, der sie verflucht und aus ihrer Heimat vertrieben hatte.",
        "Ihre Kobolde hatten das Wasser der Wunderquelle zu ihr umgeleitet, in der verzweifelten Hoffnung, sie damit heilen zu können.",
        "Doch es reichte nicht.",
        "Plötzlich ergab alles einen Sinn: die verschwundene Quelle, die gestohlenen Lebensmittel und die kranke Drachin.",
        "Wir hatten kein gewöhnliches Ungeheuer gefunden.",
        "Wir hatten jemanden gefunden, der dringend Hilfe brauchte.",
        "Was nun folgte, war kein weiterer Kampf, sondern eine Verhandlung. Und ich muss gestehen, dass ich mit Heilkräutern gewöhnlich besser umgehen kann als mit Goldmünzen.",
        "Wir kehrten ins Dorf zurück, um eine Einigung zu erzielen. Doch die Verantwortliche verlangte dafür stolze vierhundert Goldmünzen.",
        "Vierhundert!",
        "Also machten wir uns erneut auf den Weg zu Ashauch. Aus ihrem Drachenschatz erhielten wir sechshundert Goldmünzen, mit denen wir die geforderte Summe bezahlen konnten.",
        "Damit wäre die Angelegenheit eigentlich erledigt gewesen.",
        "Doch Asphodel sah das offenbar anders.",
        "Mit bemerkenswerter Fingerfertigkeit gelang es ihm, hundert Goldmünzen wieder zurückzustehlen.",
        "Ich beschloss, lieber nicht genauer nachzufragen.",
        "Am Ende erhielt jeder von uns vier Gefährten fünfzig Goldmünzen.",
        "Viel wichtiger war jedoch, was wir damit erreicht hatten.",
        "Das Wasser wurde wieder zur Wunderquelle geleitet, wo Ashauch endlich darin baden konnte.",
        "Und tatsächlich geschah das Wunder.",
        "Der Fluch wich von ihrem Körper. Ihre grün-blauen Schuppen erstrahlten wieder in voller Pracht, und die mächtige Drachin war geheilt.",
        "Zum Dank würde Ashauch fortan Wunderquell beschützen.",
        "Die Priesterschaft zeigte sich über diese Entwicklung allerdings nur mäßig erfreut. Schließlich würde das Dorf künftig wohl weniger Pilger anziehen.",
        "Nun ja. Manche Menschen sehen in einer Wunderquelle offenbar eher eine Einnahmequelle.",
        "So endete unser erstes gemeinsames Abenteuer.",
        "Wir hatten einen Kutscher gerettet, gegen Kobolde gekämpft, Gefangene befreit und einer verfluchten Drachin geholfen.",
        "Und ich hatte etwas gelernt:",
        "Nicht jedes Ungeheuer ist ein Feind. Nicht jedes Wunder gehört denen, die es verwalten. Und nicht jeder Gefährte sollte unbeaufsichtigt in der Nähe fremder Geldbeutel stehen.",
        "Ich blickte auf Heela, Gamakichi und Asphodel.",
        "Eine ungewöhnliche Gemeinschaft, gewiss.",
        "Aber ich hatte das Gefühl, dass unsere Geschichte gerade erst begonnen hatte.",
        "— Murtagh",
        "Waldgnom, Druide und neuerdings Drachenbekannter."
      ],
      "dmTribute": {
        "title": "Der Hüter der Geschichten",
        "image": "assets/references/dungeon-master-eule.webp",
        "imageAlt": "Die Eule als Symbol des Dungeon Masters",
        "paragraphs": [
          "Jede Legende braucht jemanden, der ihre Fäden in den Händen hält.",
          "Hinter den Begegnungen, den Geheimnissen und den unerwarteten Wendungen dieser Welt steht unser Dungeon Master.",
          "Er kennt die Wege, die noch vor uns liegen, die Gefahren, die im Verborgenen lauern, und manches Geheimnis, das selbst die vier Gefährten noch nicht erahnen.",
          "Doch wie unsere Geschichte tatsächlich verläuft, entscheiden am Ende die Würfel – und unsere Entscheidungen."
        ]
      },
      "inlineImages": true
    }
  ]
};
