const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "Groenten & Fruit": [
    "appel", "peer", "banaan", "sinaasappel", "citroen", "limoen", "druif", "aardbei",
    "framboos", "bosbes", "kiwi", "mango", "ananas", "meloen", "watermeloen", "kers",
    "pruim", "abrikoos", "perzik", "vijg", "tomaat", "komkommer", "paprika", "courgette",
    "aubergine", "sla", "spinazie", "andijvie", "witlof", "kool", "broccoli", "bloemkool",
    "spruitje", "wortel", "ui", "knoflook", "prei", "knolselderij", "aardappel", "zoete aardappel",
    "radijs", "rode biet", "pastinaak", "asperge", "artisjok", "champignon", "paddenstoel",
    "gember", "avocado", "groentesoep", "groente", "fruit", "salade",
  ],
  "Zuivel & Eieren": [
    "melk", "halfvolle melk", "volle melk", "magere melk", "yoghurt", "kwark", "kaas",
    "gouda", "edam", "brie", "camembert", "mozzarella", "feta", "parmezaan", "cheddar",
    "roomkaas", "smeerkaas", "boter", "margarine", "room", "slagroom", "crème fraîche",
    "ei", "eieren", "wei", "kefir",
  ],
  "Vlees & Vis": [
    "kip", "kippendij", "kipfilet", "kippenpoot", "rund", "rundvlees", "gehakt", "biefstuk",
    "varken", "varkensvlees", "spek", "ham", "worst", "salami", "rookworst", "chorizo",
    "lam", "lamsvlees", "kalfsvlees", "eend", "kalkoen", "vis", "zalm", "tonijn", "kabeljauw",
    "tilapia", "forel", "haring", "makreel", "garnaal", "kreeft", "inktvis", "mosselen",
    "oesters", "kipschnitzel", "hamburger", "gehaktbal",
  ],
  "Brood & Gebak": [
    "brood", "wit brood", "bruin brood", "volkoren brood", "stokbrood", "croissant",
    "baguette", "pistolet", "bol", "bagel", "beschuit", "cracker", "knäckebröd",
    "cake", "koek", "muffin", "wafels", "pannenkoek", "broodmix", "pita", "wrap", "tortilla",
  ],
  "Pasta, Rijst & Granen": [
    "pasta", "spaghetti", "penne", "fusilli", "lasagne", "tagliatelle", "macaroni",
    "rijst", "witte rijst", "bruine rijst", "basmati", "jasmijn rijst", "risotto",
    "couscous", "quinoa", "bulgur", "haver", "havermout", "granola", "muesli",
    "noodles", "mie", "vermicelli", "polenta",
  ],
  "Sauzen & Kruiden": [
    "saus", "ketchup", "mayonaise", "mosterd", "sambal", "sriracha", "sojasaus",
    "olijfolie", "zonnebloemolie", "kokosolie", "azijn", "balsamico", "wijn azijn",
    "zout", "peper", "paprikapoeder", "kurkuma", "komijn", "koriander", "peterselie",
    "basilicum", "oregano", "tijm", "rozemarijn", "laurier", "kaneel", "nootmuskaat",
    "kerrie", "curry", "chili", "cayennepeper", "bouillon", "suiker", "honing",
    "jam", "pindakaas", "chocoladepasta", "nutella", "sirop",
  ],
  "Diepvries": [
    "diepvries", "bevroren", "ijsje", "ijs", "sorbet", "friet", "frites", "pizza diepvries",
    "diepvriesgroente", "diepvriesvis",
  ],
  "Dranken": [
    "water", "mineraalwater", "spa", "limonade", "frisdrank", "cola", "fanta", "sprite",
    "sap", "sinaasappelsap", "appelsap", "vruchtensap", "thee", "koffie", "espresso",
    "cappuccino", "melkdrank", "karnemelk", "bier", "wijn", "rode wijn", "witte wijn",
    "champagne", "prosecco", "jenever", "whisky", "rum", "vodka", "drankje",
  ],
  "Snacks & Zoetwaren": [
    "chips", "popcorn", "nootjes", "amandelen", "cashewnoten", "pinda", "pistache",
    "chocolade", "reep", "snoep", "drop", "gummibeer", "marshmallow", "koekje",
    "stroopwafel", "speculaas", "pepernoot", "biscuit", "wafel", "toblerone",
    "kitkat", "mars", "snickers", "twix",
  ],
  "Persoonlijke Verzorging": [
    "tandpasta", "tandenborstel", "shampoo", "conditioner", "zeep", "douchegel",
    "deodorant", "scheerschuim", "scheermesje", "crème", "zonnebrandcrème",
    "lippenbalsem", "parfum", "make-up", "mascara", "foundation", "lipstick",
    "maandverband", "tampon", "tissues",
  ],
  "Schoonmaak": [
    "afwasmiddel", "vaatwasser", "vaatwasmiddel", "wasmiddel", "wasverzachter",
    "bleekwater", "allesreiniger", "wc-reiniger", "schuurmiddel", "sponzen",
    "vuilniszakken", "keukenpapier", "wc-papier", "toiletpapier", "papieren zakdoekjes",
    "aluminiumfolie", "vershoudfolie", "bakpapier",
  ],
};

export function suggestCategory(productName: string): string | null {
  const lower = productName.toLowerCase().trim();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        return category;
      }
    }
  }
  return null;
}

export const DEFAULT_CATEGORIES = Object.keys(CATEGORY_KEYWORDS);
