# ROMMEL NAAR RIJKDOM

Open **index.html** in een moderne browser. Alle illustraties, lettertypes en scripts staan lokaal. Er is geen account, installatie of internet nodig.

Op een telefoon kun je de map via een lokale webserver openen. Start op je computer in deze map bijvoorbeeld `python -m http.server 8000` en open op hetzelfde wifi-netwerk `http://<lokaal-IP-van-je-computer>:8000/`.

## Spelen

- Kies **Start dag**. Beweeg je muis of veeg over het opwindspeelgoed. De hamer slaat op een vast ritme, ook boven een lege plek. De cirkel geeft het raakpunt aan.
- Voor de start is de tafel leeg. Je begint met 24 stamina en vier speeltjes. Pas zodra de tafel helemaal leeg is, verschijnt na een korte pauze één nieuw speeltje. Elke raakslag kost één punt, ook als je meerdere spullen raakt. Spullen dichtbij krijgen nevenschade. Beweeg de muis buiten de tafel om te stoppen met slaan.
- Elke misser kost ook stamina. Gebruik al je stamina zonder één keer te missen en je krijgt 20% extra op de dagopbrengst, afgerond op hele euro’s. De bonus telt mee vóór de afrekening.
- Vanaf de tweede rake slag krijg je per vervolgslag 5 procentpunt extra op de speelgoedprijs, tot 30%. Een misser of nieuwe dag zet de combo terug op nul. Nevenschade telt als onderdeel van dezelfde klap.
- Elk speeltje heeft 5% kans om goud te zijn. Gouden speeltjes bewegen sneller, schitteren en betalen drie keer de prijs. De combobonus telt ook mee.
- Er zijn 15 perks, van gewoon tot legendarisch. Combineer bijvoorbeeld **Goudkoorts** (10% kans op goud) met **Kroonjuwelen** (vijf keer de prijs) en **Goudmijn** (2 stamina terug per gouden speeltje).
- Bij nul stamina sluit de markt. Via Escape of de staminabalk kun je pauzeren, het geluid regelen en de dag eerder beëindigen.
- Je ontgrendelt nieuwe opwindfiguren na 6, 16, 35, 65, 110 en 175 gesloopte voorwerpen. Onder **Collectie → Op tafel** zie je welke figuren je hebt vrijgespeeld. **Records** bewaart hoe vaak je elk speeltje hebt gesloopt en hoeveel geld het maximaal heeft opgeleverd.
- Een kapot speeltje geeft direct geld. Bij de dagafsluiting gaan de huur en vervallen rekeningen van je saldo af. Met **Dubbel of niets** zet je eenmalig de positieve dagwinst in, met gelijke kans op verdubbelen of verliezen. Tik of klik op de munt om te slaan. Bij **2×** krijg je de dubbele inzet terug en bij **0×** verlies je de hele inzet. Tot je slaat kun je nog terug.
- Onder **Rekeningen** zie je wat vandaag verplicht is en wat later vervalt. De huur begint op €35. Na 65, 175 en 350 gesloopte speeltjes verhuis je naar een grotere markt. De plek en het soort marktdag bepalen de toeslag of korting. Er kan één factuur tegelijk openstaan. Zolang die niet betaald is, blijft de oorspronkelijke vervaldag staan en krijg je geen nieuwe. De betaaltermijn is drie speeldagen. Het bedrag hangt af van de dienst, de markt en hoeveel werk je kraam oplevert. De berekening staat op de factuur. Een factuur die vandaag vervalt verschijnt direct na de vorige ronde. Je kunt meteen betalen of wachten tot het einde van de dag. Elke betaalde rekening geeft één keuze uit drie perks, ook bij automatische betaling. Wie vóór de vervaldag betaalt, ontvangt bovendien de bonus op de bon.
- Bij **Hamers** koop je een hamer of kies je een eerder gekocht exemplaar uit de kast. De 60 vaardigheden betaal je uit hetzelfde saldo. Op een klein scherm kun je de skill tree verschuiven en met de vier takknoppen navigeren.
- Vergelijk de negen hamers in de kast. Minder seconden per slag betekent sneller slaan. Bereik bepaalt hoe ver nevenschade reikt en beïnvloedt ook hoe precies je moet mikken. Bij de Goudbeuker betekent **25% · ×4** dat een kwart van de slagen gemiddeld viermaal de normale schade doet. De IJsmoker bevriest geraakte speeltjes één seconde. De Bliksemhamer raakt ook de dichtstbijzijnde buur op volle kracht.
- Elke vijfde dag verschijnt **Koning Kortsluiting**. De gekroonde robot versnelt en laat twee hulpjes los terwijl hij barst. Op dag 5 is zijn basisprijs €125, daarna stijgt die elke vijf dagen met €50. Ontsnapt hij, dan mis je zijn beloning. Je kunt de dag nog steeds halen door je huur en factuur te betalen.
- Kom je tekort bij de afrekening, dan sluit je kraam. De hoogste dag, verzameling en geluidsinstelling blijven in dezelfde browser bewaard als lokale opslag beschikbaar is. De overige voortgang begint opnieuw.

## Techniek

HTML, CSS en JavaScript zonder buildstap. De geluiden worden in de browser gemaakt. De licenties voor Lilita One, Nunito en de Font Awesome-pictogrammen staan in de map assets.
