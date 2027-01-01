/**
 * Speisekarte Ristorante Antonio – aus der gedruckten Karte vom 31.12.2026.
 * Eine Quelle für Admin, Kundenseite und Druck.
 * Getränke und Aperitifs stehen nicht auf diesem Blatt und bleiben unverändert.
 */

import type { AntonioGericht, AntonioKartenBlock } from './ristoranteAntonio'

function g(nr: string, name: string, note: string, preis: string, menge = ''): AntonioGericht {
  return { nr, name, note, preis, menge }
}

export const ANTONIO_KARTE: AntonioKartenBlock[] = [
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
      g('9', 'Prosciutto e Melone', 'Parmaschinken und Melone', '11,90 €'),
      g('10', 'Caprese', 'Mozzarella mit Tomaten und frischem Basilikum', '11,80 €'),
      g('11', 'Scampi alla Rucola', 'Riesengarnelen mit Rucola, Kirschtomaten und Parmesan', '15,10 €'),
      g('12', 'Carciofini al Forno', 'Artischocken mit frischem Parmesan überbacken', '12,30 €'),
      g('13', 'Antipasto di Melanzane', 'Auberginen-Vorspeise', '12,30 €'),
      g('14', 'Cocktail di Gamberetti', 'Crevetten-Cocktail', '15,10 €'),
      g('15', 'Insalata Marinara', 'Meeresfrüchte-Salat', '16,50 €'),
      g('16', 'Carpaccio di Manzo', 'Hauchdünne Rindfleischscheiben', '15,80 €'),
      g('17', 'Funghi Portofino', 'große Champignons gefüllt mit Spinat, Schinken und Gorgonzola', '13,90 €'),
    ],
  },
  {
    titel: 'Insalate – Salate',
    gerichte: [
      g('20', 'Insalata Verde', 'Grüner Salat', '6,90 €'),
      g('21', 'Insalata di Cetrioli', 'Gurkensalat', '7,10 €'),
      g('22', 'Insalata di Pomodori', 'Tomatensalat (auf Wunsch mit roten Zwiebeln)', '7,90 €'),
      g('23', 'Insalata Mista', 'Gemischter Salat', '7,80 €'),
      g('24', 'Insalata Primavera', 'Grüner gemischter Salat mit Thunfisch', '14,80 €'),
      g('25', 'Insalata Pecoraio', 'Großer gemischter Salat mit Schafkäse, Schinken und Artischocken', '14,80 €'),
      g('26', 'Insalata „Portofino“', 'Großer gemischter Salat mit Mozzarella, Rohschinken und schwarzen Oliven', '14,80 €'),
      g('27', 'Insalata di Campo', 'Rucola-Salat mit Kirschtomaten, Crevetten, Mozzarella und Zitronensaft', '15,80 €'),
      g('29', 'Insalata „Fitness“', 'Gemischter Salat mit Hühnerstreifen', '14,60 €'),
    ],
  },
  {
    titel: 'Zuppe – Suppen',
    gerichte: [
      g('30', 'Crema di Pomodoro', 'Tomatensuppe', '6,90 €'),
      g('31', "Zuppa d' Aglio", 'Knoblauchsuppe', '7,10 €'),
      g('32', 'Zuppa di Vongole', 'Muschelsuppe', '9,20 €'),
      g('33', 'Minestrone', 'Italienische Gemüsesuppe', '7,80 €'),
      g('34', 'Zuppa Francese', 'Zwiebelsuppe', '8,30 €'),
      g('35', 'Zuppa Popla di Granchio e Gamberi', 'Krebsfleischsuppe mit Garnelen', '9,90 €'),
    ],
  },
  {
    titel: 'Spaghetti',
    gerichte: [
      g('60', 'Napoli', 'Spaghetti mit Tomatensauce', '12,80 €'),
      g('61', 'Alla Bolognese', 'Spaghetti in Fleischsauce', '14,80 €'),
      g('62', 'Alla Carbonara', 'Spaghetti mit Sahne, Schinken und Ei', '14,50 €'),
      g('63', '„Cavalleria Rusticana“', 'Spaghetti mit Knoblauch, Olivenöl und Peperoncini (pikant)', '12,80 €'),
      g('64', "All' Amatriciana", 'Spaghetti mit roten Zwiebeln, Speck und Tomatensauce', '15,80 €'),
      g('75', '„Portofino“', 'Spaghetti nach Art des Hauses', '16,10 €'),
      g('76', 'Alla Marinara', 'Spaghetti mit Meeresfrüchten', '17,10 €'),
      g('78', 'Alla Palermitana', 'mit frischem Broccoli, Oliven, Knoblauch in Tomatensauce', '15,80 €'),
      g('79', 'Al Pesto Genovese', 'Spaghetti mit Basilikum, Kartoffeln und grünen Bohnen (hausgemacht)', '14,80 €'),
    ],
  },
  {
    titel: 'Gnocchi – hausgemachte Kartoffelnockerl',
    gerichte: [
      g('80', 'Gnocchi alla Sorrentina', 'mit Tomatensauce und Mozzarella', '13,80 €'),
      g('81', 'Gnocchi alla Bolognese', 'mit Fleischsauce und Sahne', '14,30 €'),
      g('82', 'Gnocchi della Casa', 'mit Tomatensauce, Schinken, Broccoli und Sahne', '14,90 €'),
      g('83', 'Gnocchi alla Gorgonzola', 'mit Gorgonzolarahmsauce', '14,80 €'),
    ],
  },
  {
    titel: 'Lasagne',
    gerichte: [
      g('84', 'Lasagne al Forno', 'Nudelauflauf überbacken', '13,90 €'),
      g('85', 'Lasagne „La Bohème“', 'Nudelauflauf mit Auberginen', '13,80 €'),
      g('86', 'Cannelloni con Ricotta e Spinaci', 'Cannelloni mit Ricotta und Spinat', '13,90 €'),
    ],
  },
  {
    titel: 'Tagliolini',
    gerichte: [
      g('87', 'Tagliolini al Salmone', 'Hausgemachte flache Spaghetti mit Räucherlachs und Spargel', '16,90 €'),
      g('88', 'Tagliolini con Polpa di Granchio', 'mit Krebsfleisch', '17,10 €'),
      g('89', 'Tagliolini e Pesto', 'Nach Art des Hauses', '17,10 €'),
      g('90', 'Tagliolini „Portofino“', 'mit Hühnerstreifen, Broccoli und Sahne', '17,50 €'),
      g('91', 'Tagliolini Agli Scampi', 'mit Riesengarnelen', '17,60 €'),
    ],
  },
  {
    titel: 'Penne – Maccheroni',
    gerichte: [
      g('92', "All' Arrabbiata", 'mit Tomatensauce (scharf)', '13,10 €'),
      g('93', '„Tenore“', 'mit Erbsen, Schinken und Sahne', '14,90 €'),
      g('94', 'Alla Contadina', 'mit Gorgonzola und Broccoli', '15,80 €'),
      g('95', 'Al Forno', 'mit Broccoli, Schinken, Fleischsauce und Käse überbacken', '15,90 €'),
      g('96', 'Penne con Zucchini e Zafferano', 'mit Zucchini und Safran', '15,20 €'),
      g('97', 'Alla Casalinga', 'mit Schinken, Champignon, Tomatensauce und Erbsen', '15,50 €'),
    ],
  },
  {
    titel: 'Tagliatelle – Bandnudeln (hausgemacht)',
    gerichte: [
      g('98', 'Al Pomodoro', 'mit Tomatensauce', '13,20 €'),
      g('99', 'Tagliatelle al Salmone', 'mit Lachs', '15,90 €'),
      g('100', 'Acconciate', 'mit Schinken und Gorgonzolarahmsauce', '15,80 €'),
      g('101', 'Tagliatelle Mare e Monti', 'im Ofen überbacken', '17,10 €'),
    ],
  },
  {
    titel: 'Tortellini',
    gerichte: [
      g('102', 'Agnolotti Burro e Salvia', 'Taschennudeln gefüllt mit Topfen, Spinat in Butter, Salbei in Tomatensauce', '16,90 €'),
      g('103', 'Alla Panna', 'mit Schinken und Sahne', '14,90 €'),
      g('104', 'Napoli', 'mit Tomatensauce und Sahne', '13,90 €'),
      g('105', 'Alla Bolognese', 'mit Fleischsauce und Sahne', '14,50 €'),
      g('106', 'Della Nonna', 'mit Gorgonzolarahmsauce, Spinat, Broccoli und Sahne', '15,90 €'),
      g('107', 'Tortellini con Funghi Porcini', 'mit Steinpilzen und Rahmsauce', '16,90 €'),
      g('108', 'Tris di Pasta', 'verschiedene Nudelsorten', '18,90 €'),
      g('109', 'Bis di Pasta', 'Cannelloni und Gnocchi', '17,90 €'),
    ],
  },
  {
    titel: 'Pizze',
    gerichte: [
      g('110', 'Margherita', 'mit Tomaten und Mozzarella', '11,50 €'),
      g('111', 'Napoli', 'mit Tomaten, Mozzarella, Sardellen, Kapern und Oliven', '14,90 €'),
      g('112', "All' Aglio", 'mit Tomaten, Mozzarella und Knoblauch', '13,20 €'),
      g('113', 'Alla Romana', 'mit Tomaten, Mozzarella, Champignon und Schinken', '14,80 €'),
      g('114', 'Ai Funghi', 'mit Tomaten, Mozzarella und Champignon', '13,50 €'),
      g('115', 'Al Prosciutto', 'mit Tomaten, Mozzarella und Schinken', '13,80 €'),
      g('116', 'Al Salame', 'mit Tomaten, Mozzarella und Salami', '13,80 €'),
      g('117', 'Vesuvio', 'mit Tomaten, Mozzarella, Schinken, Salami und Champignon (scharf)', '15,30 €'),
      g('118', '„Rusticana“', 'mit Tomaten, Mozzarella, Artischocken, Champignon, Schinken und Ei', '15,50 €'),
      g('119', 'Capricciosa', 'mit Tomaten, Mozzarella, Salami, Zwiebel, Champignon, Peperoni und Oliven', '15,40 €'),
      g('120', 'Quattro Stagioni', 'mit Tomaten, Mozzarella, Schinken, Salami, Champignon, Oliven und Peperoni', '15,80 €'),
      g('121', 'Calzone', 'gefüllte Pizzatasche mit Tomaten, Mozzarella, Schinken, Champignon, Oliven und Peperoni', '15,70 €'),
      g('122', 'Ai Quattro Formaggi', 'mit vier verschiedenen Käsesorten', '14,50 €'),
      g('123', 'Speciale', 'mit Tomaten, Mozzarella, Spargel, Gorgonzola und Schinken', '15,50 €'),
      g('124', 'Ai Gamberetti', 'mit Tomaten, Mozzarella, Shrimps und Knoblauch', '17,40 €'),
      g('125', 'Hawaii', 'mit Tomaten, Mozzarella, Ananas und Schinken', '14,40 €'),
      g('126', '„Pavarotti“', 'mit Tomaten, Mozzarella und frischem Gemüse', '14,50 €'),
      g('127', 'Don Camillo', 'mit Tomaten, Mozzarella, Rohschinken und Knoblauch', '15,50 €'),
      g('128', 'Io e Te', 'mit Tomaten, Mozzarella, Rucola und Rohschinken', '15,90 €'),
      g('129', 'Al Tonno', 'mit Tomaten, Mozzarella, Thunfisch und Zwiebeln', '15,50 €'),
      g('130', '„Portofino“', 'mit Hackfleisch, Zwiebeln, Champignon und Mozzarella', '15,60 €'),
    ],
  },
  {
    titel: 'Risotto',
    gerichte: [
      g('178', 'Milanese', 'mit Safran', '15,10 €'),
      g('179', 'Buon Gustaio', 'mit Artischocken, Crevetten, Zwiebeln und Knoblauch', '16,20 €'),
      g('180', 'Primavera', 'mit frischem Gemüse der Saison', '15,20 €'),
      g('181', 'Ai Funghi Porcini', 'mit Steinpilzen, Zwiebeln, Knoblauch und Tomatensauce', '16,80 €'),
      g('182', 'Marinara', 'mit Meeresfrüchten und Knoblauch', '16,90 €'),
    ],
  },
  {
    titel: 'Carne – Fleisch',
    hinweis: 'Wahlweise zubereiten: AL PEPE … AL FUNGHI … ALLA GRIGLIA',
    gerichte: [
      g('36', 'Bistecca ai Funghi', 'vom Rind mit Champignonsauce', '23,90 €'),
      g('37', 'Bistecca al Gorgonzola', 'vom Rind mit Gorgonzolasauce', '24,90 €'),
      g('38', 'Bistecca al Pepe Verde', 'vom Rind mit Pfefferrahmsauce', '25,50 €'),
      g('39', "Bistecca al' Italia", 'Rindsschnitzel leicht in Butter gebraten, mit frischem Basilikum und Knoblauch in Zitronensauce', '25,50 €'),
      g('41', 'Bistecca alla Valdostana', 'vom Rind mit Schinken, Tomatensauce und Käse überbacken', '26,80 €'),
      g('42', 'Bistecca di Vitello con Rucola', 'mit Rucola und Parmesan', '25,90 €'),
      g('43', 'Bistecca al Barolo', 'mit Rotweinsauce und Zwiebeln', '27,20 €'),
      g('44', 'Filetto di Manzo', 'Rindsfiletsteak', '38,80 €'),
    ],
  },
  {
    titel: 'Carne di Vitello – Gerichte vom Kalb',
    hinweis: 'Zu jedem Fleischgericht gibt es eine Beilage nach Wahl.',
    gerichte: [
      g('40', 'Saltimbocca alla „Romana“', 'Schnitzel mit Parmaschinken und Salbei in Weißweinsauce', '24,70 €'),
      g('45', 'Scaloppina ai Funghi', 'Champignon-Rahmschnitzel', '23,90 €'),
      g('46', 'Scaloppina al Gorgonzola', 'Schnitzel mit Gorgonzolasauce', '24,80 €'),
      g('47', 'Piccata alla Milanese', 'Schnitzel mit Ei und Käse paniert, dazu Spaghetti mit Tomatensauce', '24,50 €'),
      g('48', 'Scaloppina alla Contadina', 'Schnitzel mit Champignon, Erbsen, Schinken und Rahm', '24,80 €'),
      g('49', 'Scaloppina al Limone', 'Schnitzel mit Zitronensauce', '24,90 €'),
    ],
  },
  {
    titel: 'Pesce – Fisch',
    hinweis: 'Zu jedem Fleisch- oder Fischgericht wird als Beilage gemischter Salat und Gemüse serviert.',
    gerichte: [
      g('50', 'Calamari Fritti', 'Tintenfisch frittiert mit Sauce Tatare', '23,50 €'),
      g('51', 'Calamari alla Livornese', 'Tintenfisch mit Tomatensauce, Oliven und Zwiebeln', '23,90 €'),
      g('52', 'Calamari alla Griglia', 'Tintenfisch gegrillt', '23,90 €'),
      g('53', 'Scampi alla Griglia', 'Riesengarnelen gegrillt', '29,90 €'),
      g('54', 'Scampi alla „Turandot“', 'Riesengarnelen nach Art des Hauses', '30,90 €'),
      g('55', 'Scampi al Pepe Verde', 'Riesengarnelen mit Pfeffersauce', '32,90 €'),
      g('56', 'Spiedini Orto Mare', 'Riesengarnelenspieß im Speckmantel mit Paprika und Artischocken', '34,90 €'),
      g('57', 'Calamari alla Nostromo', 'gegrillter Tintenfisch gefüllt mit Lachs', '35,90 €'),
      g('59', 'Carnevale di Pesce', 'gegrillte Fischplatte (für 2 Personen)', '69,90 €'),
    ],
  },
  {
    titel: 'Dessert',
    gerichte: [
      g('131', 'Panna Cotta', 'Sahnepudding', '7,90 €'),
      g('132', 'Verschiedene Sorbet nach Wahl mit Sekt', '', '7,90 €'),
      g('133', 'Tiramisu', '', '7,90 €'),
      g('134', 'Macedonia di Frutta', 'frischer Obstsalat mit Vanilleeis', '9,50 €'),
      g('135', 'Gelato di Vaniglia con Lamponi', 'Vanilleeis mit heißen Himbeeren', '9,90 €'),
      g('136', 'Profiteroles', '', '7,90 €'),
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

/** Alte gedruckte Karte vor dem 31.12.2026: Margherita noch 7,50 € oder Salat 28. */
export function antonioIstAlteGedruckteKarte(
  karte: { titel: string; gerichte: { nr?: string; name: string; preis?: string }[] }[] | undefined,
): boolean {
  const bloecke = karte ?? []
  if (bloecke.some((block) => block.titel.includes('Küchenchef'))) return true
  const gerichte = bloecke.flatMap((block) => block.gerichte)
  if (gerichte.some((g) => g.nr === '28' || g.name === 'Insalata di Rucola')) return true
  const margherita = gerichte.find((g) => g.nr === '110' && g.name === 'Margherita')
  return margherita?.preis === '7,50 €'
}
