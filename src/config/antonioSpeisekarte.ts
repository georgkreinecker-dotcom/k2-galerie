/**
 * Speisekarte Ristorante Antonio – aus den Fotos der gedruckten Karte.
 * Eine Quelle für Admin, Kundenseite und Druck.
 * Fotos waren unten abgeschnitten: fehlende Zeilen im Admin ergänzen.
 */

import type { AntonioGericht, AntonioKartenBlock } from './ristoranteAntonio'

function g(nr: string, name: string, note: string, preis: string, menge = ''): AntonioGericht {
  return { nr, name, note, preis, menge }
}

export const ANTONIO_KARTE: AntonioKartenBlock[] = [
  {
    titel: 'Unser Küchenchef empfiehlt',
    gerichte: [
      g('', 'Tagliatelle Nere con seppie e Asparagi', 'Schwarze Bandnudeln mit Tintenfisch, Spargel und frischen Tomaten', '13,80 €'),
      g('', 'Penne Ruccola e Pomodori', 'Penne mit Rucola, Zwiebeln, Knoblauch, Olivenöl, frischen Tomaten und frischem Parmesan', '12,90 €'),
      g('', "Cozze All' Aglio e Prezzemolo", 'Miesmuscheln mit Knoblauch und Petersilie in Weißweinsauce oder Tomatensauce', '12,90 €'),
      g('', 'Gnocchi con Funghi Porcini', 'Gnocchi mit Steinpilzen, Basilikum, Zwiebeln, frischen Tomaten, Olivenöl, Knoblauch und Cremefine', '12,30 €'),
      g('', 'Orata Alla Griglia', 'Gegrillte Dorade mit Kartoffeln, Rosmarin und Gemüse', '23,90 €'),
    ],
  },
  {
    titel: 'Aperitivi – Aperitifs',
    gerichte: [
      g('2', 'Prosecco', '', '4,60 €'),
      g('3', 'Campari Soda', '', '4,80 €'),
      g('4', 'Campari Orange', '', '4,80 €'),
      g('5', 'Martini rosso / bianco', '', '4,80 €'),
      g('6', 'Kir Royal', 'erfrischendes Mixgetränk aus bestem Creme de Cassis und Sekt', '7,50 €'),
      g('7', 'Sherry Dry', '', '4,80 €'),
      g('8', 'Sekt Orange', '', '5,10 €'),
    ],
  },
  {
    titel: 'Antipasti – Vorspeisen',
    gerichte: [
      g('9', 'Prosciutto e Melone', 'Parmaschinken und Melone', '9,90 €'),
      g('10', 'Caprese', 'Mozzarella mit Tomaten und frischem Basilikum', '9,20 €'),
      g('11', 'Scampi alla Rucola', 'Riesengarnelen mit Rucola, Kirschtomaten und Parmesan', '12,50 €'),
      g('12', 'Carciofini al Forno', 'Artischocken mit frischem Parmesan überbacken', '8,70 €'),
      g('13', 'Antipasto di Melanzane', 'Auberginen-Vorspeise', '9,90 €'),
      g('14', 'Cocktail di Gamberetti', 'Crevetten-Cocktail', '9,90 €'),
      g('15', 'Insalata Marinara', 'Meeresfrüchte-Salat', '11,30 €'),
      g('16', 'Carpaccio di Manzo', 'Hauchdünne Rindfleischscheiben', '10,50 €'),
      g('17', 'Funghi Portofino', 'große Champignons gefüllt mit Spinat, Schinken und Gorgonzola', '9,90 €'),
    ],
  },
  {
    titel: 'Insalate – Salate',
    gerichte: [
      g('20', 'Insalata Verde', 'Grüner Salat', '4,60 €'),
      g('21', 'Insalata di Cetrioli', 'Gurkensalat', '4,60 €'),
      g('22', 'Insalata di Pomodori', 'Tomatensalat (auf Wunsch mit roten Zwiebeln)', '4,60 €'),
      g('23', 'Insalata Mista', 'Gemischter Salat', '4,80 €'),
      g('24', 'Insalata Primavera', 'Grüner gemischter Salat mit Thunfisch', '8,50 €'),
      g('25', 'Insalata Pecoraio', 'Großer gemischter Salat mit Schafkäse, Schinken und Artischocken', '8,50 €'),
      g('26', 'Insalata „Portofino“', 'Großer gemischter Salat mit Mozzarella, Rohschinken und schwarzen Oliven', '8,90 €'),
      g('27', 'Insalata di Campo', 'Rucola-Salat mit Kirschtomaten, Croutons, Mozzarella und Zitronensaft', '9,90 €'),
      g('28', 'Insalata di Rucola', 'Rucolasalat mit Kirschtomaten und Parmesan', '8,20 €'),
      g('29', 'Insalata „Fitness“', 'Gemischter Salat mit Hühnerstreifen', '9,50 €'),
    ],
  },
  {
    titel: 'Zuppe – Suppen',
    gerichte: [
      g('30', 'Crema di Pomodoro', 'Tomatensuppe', '4,70 €'),
      g('31', "Zuppa d' Aglio", 'Knoblauchsuppe', '4,90 €'),
      g('32', 'Zuppa di Vongole', 'Muschelsuppe', '5,40 €'),
      g('33', 'Minestrone', 'Italienische Gemüsesuppe', '4,80 €'),
      g('34', 'Zuppa Francese', 'Zwiebelsuppe', '5,20 €'),
      g('35', 'Zuppa Popla di Granchio e Gamberi', 'Krebsfleischsuppe mit Garnelen', '6,50 €'),
    ],
  },
  {
    titel: 'Spaghetti',
    gerichte: [
      g('60', 'Napoli', 'Spaghetti mit Tomatensauce', '8,20 €'),
      g('61', 'Alla Bolognese', 'Spaghetti in Fleischsauce', '9,50 €'),
      g('62', 'Alla Carbonara', 'Spaghetti mit Sahne, Schinken und Ei', '9,90 €'),
      g('63', '„Cavalleria Rusticana“', 'Spaghetti mit Knoblauch, Olivenöl und Peperoncini (pikant)', '9,50 €'),
      g('64', "All' Amatriciana", 'Spaghetti mit roten Zwiebeln, Speck und Tomatensauce', '9,10 €'),
      g('75', '„Portofino“', 'Spaghetti nach Art des Hauses', '11,50 €'),
      g('76', 'Alla Marinara', 'Spaghetti mit Meeresfrüchten', '12,90 €'),
      g('78', 'Alla Palermitana', 'mit frischem Broccoli, Oliven, Knoblauch in Tomatensauce', '9,70 €'),
      g('79', 'Al Pesto Genovese', 'Spaghetti mit Basilikum, Kartoffeln und grünen Bohnen (hausgemacht)', '9,50 €'),
    ],
  },
  {
    titel: 'Gnocchi – hausgemachte Kartoffelnockerl',
    gerichte: [
      g('80', 'Gnocchi alla Sorrentina', 'mit Tomatensauce und Mozzarella', '9,90 €'),
      g('81', 'Gnocchi alla Bolognese', 'mit Fleischsauce und Sahne', '9,50 €'),
      g('82', 'Gnocchi della Casa', 'mit Tomatensauce, Schinken, Broccoli und Sahne', '10,40 €'),
      g('83', 'Gnocchi alla Gorgonzola', 'mit Gorgonzolasahnesauce', '10,20 €'),
    ],
  },
  {
    titel: 'Lasagne',
    gerichte: [
      g('84', 'Lasagne al Forno', 'Nudelauflauf überbacken', '9,80 €'),
      g('85', 'Lasagne „La Bohème“', 'Nudelauflauf mit Auberginen', '9,90 €'),
      g('86', 'Cannelloni con Ricotta e Spinaci', 'Cannelloni mit Ricotta und Spinat', '11,20 €'),
    ],
  },
  {
    titel: 'Tagliolini',
    gerichte: [
      g('87', 'Tagliolini al Salmone', 'Hausgemachte flache Spaghetti mit Räucherlachs und Spargel', '12,50 €'),
      g('88', 'Tagliolini con Polpa di Granchio', 'mit Krebsfleisch', '12,90 €'),
      g('89', 'Tagliolini e Pesto', 'Nach Art des Hauses', '12,50 €'),
      g('90', 'Tagliolini „Portofino“', 'mit Hühnerstreifen, Broccoli und Sahne', '12,50 €'),
      g('91', 'Tagliolini Alla Scampi', 'mit Riesengarnelen', '12,90 €'),
    ],
  },
  {
    titel: 'Penne – Maccheroni',
    gerichte: [
      g('92', "All' Arrabbiata", 'mit Tomatensauce (scharf)', '9,60 €'),
      g('93', '„Tenore“', 'mit Erbsen, Schinken und Sahne', '9,90 €'),
      g('94', 'Alla Contadina', 'mit Gorgonzola und Broccoli', '10,50 €'),
      g('95', 'Al Forno', 'mit Broccoli, Schinken, Fleischsauce und Käse überbacken', '10,50 €'),
      g('96', 'Penne con Zucchini e Zafferano', 'mit Zucchini und Safran', '10,50 €'),
      g('97', 'Alla Casalinga', 'mit Schinken, Champignon, Tomatensauce und Erbsen', '9,90 €'),
    ],
  },
  {
    titel: 'Tagliatelle – Bandnudeln (hausgemacht)',
    gerichte: [
      g('98', 'Al Pomodoro', 'mit Tomatensauce', '9,80 €'),
      g('99', 'Tagliatelle al Salmone', 'mit Lachs', '10,50 €'),
      g('100', 'Acconciate', 'mit Schinken und Gorgonzolasahnesauce', '10,50 €'),
      g('101', 'Tagliatelle Mare e Monti', 'im Ofen überbacken', '11,40 €'),
    ],
  },
  {
    titel: 'Tortellini',
    gerichte: [
      g('102', 'Agnolotti Burro e Salvia', 'Taschennudeln gefüllt mit Topfen, Spinat in Butter, Salbei in Tomatensauce', '11,40 €'),
      g('103', 'Alla Panna', 'mit Schinken und Sahne', '10,50 €'),
      g('104', 'Napoli', 'mit Tomatensauce und Sahne', '9,60 €'),
      g('105', 'Alla Bolognese', 'mit Fleischsauce und Sahne', '9,90 €'),
      g('106', 'Della Nonna', 'mit Gorgonzolasahnesauce, Spinat, Broccoli und Sahne', '10,70 €'),
      g('107', 'Tortellini con Funghi Porcini', 'mit Steinpilzen und Rahmsauce', '10,70 €'),
      g('108', 'Tris di Pasta', 'verschiedene Nudelsorten', '12,50 €'),
      g('109', 'Bis di Pasta', 'Cannelloni und Gnocchi', '12,10 €'),
    ],
  },
  {
    titel: 'Pizze',
    gerichte: [
      g('110', 'Margherita', 'mit Tomaten und Mozzarella', '7,50 €'),
      g('111', 'Napoli', 'mit Tomaten, Mozzarella, Sardellen, Kapern und Oliven', '7,90 €'),
      g('112', "All' Aglio", 'mit Tomaten, Mozzarella und Knoblauch', '7,80 €'),
      g('113', 'Alla Romana', 'mit Tomaten, Mozzarella, Champignon und Schinken', '8,80 €'),
      g('114', 'Ai Funghi', 'mit Tomaten, Mozzarella und Champignon', '8,10 €'),
      g('115', 'Al Prosciutto', 'mit Tomaten, Mozzarella und Schinken', '8,20 €'),
      g('116', 'Al Salame', 'mit Tomaten, Mozzarella und Salami', '8,20 €'),
      g('117', 'Vesuvio', 'mit Tomaten, Mozzarella, Schinken, Salami und Champignon (scharf)', '9,00 €'),
      g('118', '„Rusticana“', 'mit Tomaten, Mozzarella, Artischocken, Champignon, Schinken und Ei', '9,10 €'),
      g('119', 'Capricciosa', 'mit Tomaten, Mozzarella, Salami, Zwiebel, Champignon, Peperoni und Oliven', '9,50 €'),
      g('120', 'Quattro Stagioni', 'mit Tomaten, Mozzarella, Schinken, Salami, Champignon, Oliven und Peperoni', '9,50 €'),
      g('121', 'Calzone', 'gefüllte Pizzatasche mit Tomaten, Mozzarella, Schinken, Champignon, Oliven und Peperoni', '9,60 €'),
      g('122', 'Ai Quattro Formaggi', 'mit vier verschiedenen Käsesorten', '9,50 €'),
      g('123', 'Speciale', 'mit Tomaten, Mozzarella, Spargel, Gorgonzola und Schinken', '9,50 €'),
      g('124', 'Ai Gamberetti', 'mit Tomaten, Mozzarella, Shrimps und Knoblauch', '9,70 €'),
      g('125', 'Hawaii', 'mit Tomaten, Mozzarella, Ananas und Schinken', '9,40 €'),
      g('126', '„Pavarotti“', 'mit Tomaten, Mozzarella und frischem Gemüse', '9,20 €'),
      g('127', 'Don Camillo', 'mit Tomaten, Mozzarella, Rohschinken und Knoblauch', '10,10 €'),
      g('128', 'Io e Te', 'mit Tomaten, Mozzarella, Rucola und Rohschinken', '10,40 €'),
      g('129', 'Al Tonno', 'mit Tomaten, Mozzarella, Thunfisch und Zwiebeln', '8,80 €'),
      g('130', '„Portofino“', 'mit Hackfleisch, Zwiebeln, Champignon und Mozzarella', '10,10 €'),
    ],
  },
  {
    titel: 'Risotto',
    gerichte: [
      g('178', 'Milanese', 'mit Safran', '9,90 €'),
      g('179', 'Buon Gustaio', 'mit Artischocken, Garnelen, Zwiebeln und Knoblauch', '11,50 €'),
      g('180', 'Primavera', 'mit frischem Gemüse der Saison', '9,90 €'),
      g('181', 'Ai Funghi Porcini', 'mit Steinpilzen, Zwiebeln, Knoblauch und Tomatensauce', '11,70 €'),
      g('182', 'Marinara', 'mit Meeresfrüchten und Knoblauch', '12,90 €'),
    ],
  },
  {
    titel: 'Carne – Fleisch',
    hinweis: 'Wahlweise zubereiten: AL PEPE … AL FUNGHI … ALLA GRIGLIA',
    gerichte: [
      g('36', 'Bistecca ai Funghi', 'vom Rind mit Champignonsauce', '19,20 €'),
      g('37', 'Bistecca al Gorgonzola', 'vom Rind mit Gorgonzolasauce', '19,20 €'),
      g('38', 'Bistecca al Pepe Verde', 'vom Rind mit Pfefferrahmsauce', '19,50 €'),
      g('39', 'Bistecca al Italia', 'Rindsschnitzel leicht in Butter gebraten, mit frischem Basilikum und Knoblauch in Zitronensauce', '18,50 €'),
      g('41', 'Bistecca alla Valdostana', 'vom Rind mit Schinken, Tomatensauce und Käse überbacken', '20,20 €'),
      g('42', 'Bistecca di Vitello con Rucola', 'mit Rucola und Parmesan', '20,20 €'),
      g('43', 'Bistecca al Barolo', 'mit Rotweinsauce und Zwiebeln', '20,20 €'),
      g('44', 'Filetto di Manzo', 'Rindsfiletsteak', '26,60 €'),
    ],
  },
  {
    titel: 'Carne di Vitello – Gerichte vom Kalb',
    hinweis: 'Zu jedem Fleischgericht gibt es eine Beilage nach Wahl.',
    gerichte: [
      g('40', 'Saltimbocca alla „Romana“', 'Schnitzel mit Parmaschinken und Salbei in Weißweinsauce', '19,80 €'),
      g('45', 'Scaloppina ai Funghi', 'Champignon-Rahmschnitzel', '15,90 €'),
      g('46', 'Scaloppina al Gorgonzola', 'Schnitzel mit Gorgonzolasauce', '16,30 €'),
      g('47', 'Piccata alla Milanese', 'Schnitzel mit Ei und Käse paniert, dazu Spaghetti mit Tomatensauce', '16,60 €'),
      g('48', 'Scaloppina alla Contadina', 'Schnitzel mit Champignon, Erbsen, Schinken und Rahm', '16,30 €'),
      g('49', 'Scaloppina al Limone', 'Schnitzel mit Zitronensauce', '15,90 €'),
    ],
  },
  {
    titel: 'Pesce – Fisch',
    hinweis: 'Zu jedem Fleisch- oder Fischgericht wird als Beilage gemischter Salat und Gemüse serviert.',
    gerichte: [
      g('50', 'Calamari Fritti', 'Tintenfisch frittierte mit Sauce Tartare', '16,70 €'),
      g('51', 'Calamari alla Livornese', 'Tintenfisch mit Tomatensauce, Oliven und Zwiebeln', '17,70 €'),
      g('52', 'Calamari alla Griglia', 'Tintenfisch gegrillt', '17,50 €'),
      g('53', 'Scampi alla Griglia', 'Riesengarnelen gegrillt', '25,90 €'),
      g('54', 'Scampi alla „Turandot“', 'Riesengarnelen nach Art des Hauses', '26,50 €'),
      g('55', 'Scampi al Pepe Verde', 'Riesengarnelen mit Pfeffersauce', '26,50 €'),
      g('56', 'Spiedini Otto Mare', 'Meeresgarnelenspieß im Speckmantel mit Paprika und Artischocken', '25,50 €'),
      g('57', 'Calamari alla Nostromo', 'gegrillter Tintenfisch gefüllt mit Lachs', '25,80 €'),
      g('59', 'Carnevale di Pesce', 'gegrillte Fischplatte (für 2 Personen)', '55,50 €'),
    ],
  },
  {
    titel: 'Dessert',
    gerichte: [
      g('131', 'Panna Cotta', 'Sahnepudding', '5,90 €'),
      g('132', 'Verschiedene Sorbet nach Wahl mit Sekt', '', '5,90 €'),
      g('133', 'Tiramisu', '', '5,90 €'),
      g('134', 'Macedonia di Frutta', 'frischer Obstsalat mit Vanilleeis', '6,90 €'),
      g('135', 'Gelato di Vaniglia con Lamponi', 'Vanilleeis mit heißen Himbeeren', '5,90 €'),
      g('136', 'Profiteroles', '', '5,90 €'),
    ],
  },
  {
    titel: 'Liquori Forti – Spirituosen',
    gerichte: [
      g('163', 'Sambuca', '', '3,90 €', '2 cl'),
      g('164', 'Amaretto', '', '3,90 €', '2 cl'),
      g('165', 'Vecchia Romagna', '', '4,90 €', '2 cl'),
      g('166', 'Remy Martin', '', '5,10 €', '2 cl'),
      g('167', 'Averna', '', '4,70 €', '2 cl'),
      g('168', 'Ramazzotti', '', '4,70 €', '2 cl'),
      g('169', 'Fernet Branca', '', '4,70 €', '2 cl'),
      g('170', 'Jack Daniels', '', '5,90 €', '4 cl'),
      g('171', 'Chivas Regal', '', '7,10 €', '4 cl'),
      g('172', 'Baileys', '', '4,70 €', '2 cl'),
    ],
  },
  {
    titel: 'Bevande senza alcool – alkoholfreie Getränke',
    gerichte: [
      g('140', 'Apfelsaft', '', '3,10 / 3,80 €', '0,3 / 0,5 l'),
      g('141', 'Apfelsaft gespritzt', '', '3,10 / 3,80 €', '0,3 / 0,5 l'),
      g('142', 'Orangensaft', '', '3,10 / 3,80 €', '0,3 / 0,5 l'),
      g('143', 'Orangensaft gespritzt', '', '3,10 / 3,80 €', '0,3 / 0,5 l'),
      g('144', 'Coca Cola', '', '3,10 / 3,90 €', '0,33 / 0,5 l'),
      g('145', 'Fanta', '', '3,10 / 3,90 €', '0,33 / 0,5 l'),
      g('146', 'Sprite', '', '3,10 / 3,90 €', '0,33 / 0,5 l'),
      g('147', 'Spezi', '', '3,10 / 3,90 €', '0,33 / 0,5 l'),
      g('148', 'Mineralwasser', '', '2,80 €', '0,33 l'),
      g('149', 'Bitter Lemon', '', '3,10 €', '0,2 l'),
      g('150', 'Vitamin Nektar', '', '3,50 €', '0,5 l'),
      g('151', 'Traubensaft', '', '3,50 €', '0,5 l'),
      g('152', 'Johannisbeersaft', '', '3,50 €', '0,5 l'),
      g('153', 'Eistee', '', '3,10 / 3,90 €', '0,3 / 0,5 l'),
    ],
  },
  {
    titel: 'Tè e Cafè – Tee und Kaffee',
    gerichte: [
      g('154', 'Espresso Coretto Grappa', '', '4,70 €'),
      g('155', 'Espresso', '', '2,50 €'),
      g('156', 'Cafè', '', '2,80 €'),
      g('157', 'Cappuccino', '', '3,10 €'),
      g('158', 'Tè – Tee mit Zitrone und Milch', '', '2,70 €'),
      g('159', 'warmer Amaretto mit Sahne', '', '4,60 €'),
      g('160', 'Milchcafé', '', '3,40 €'),
      g('161', 'Latte Macchiato', '', '3,40 €'),
      g('162', 'Espresso Macchiato', '', '2,80 €'),
    ],
  },
  {
    titel: 'Birra – Bier',
    gerichte: [
      g('173', 'Birra Piccola – kleines Bier', '', '3,40 €', '0,3 l'),
      g('174', 'Birra Grande – großes Bier', '', '3,90 €', '0,5 l'),
      g('175', 'Radler', '', '3,50 / 3,90 €', '0,3 / 0,5 l'),
      g('176', 'Weizenbier vom Fass', '', '3,50 / 4,10 €', '0,3 / 0,5 l'),
      g('177', 'alkoholfreies Bier', '', '3,90 €', '0,5 l'),
    ],
  },
]

export function antonioIstPlatzhalterKarte(karte: { titel: string; gerichte: { name: string }[] }[] | undefined): boolean {
  const namen = (karte ?? []).flatMap((block) => block.gerichte.map((g) => g.name))
  return namen.includes('Pizza des Hauses') && namen.includes('Pasta des Tages')
}
