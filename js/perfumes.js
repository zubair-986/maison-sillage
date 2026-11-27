/* ==========================================================================
   Maison Sillage — Editable Perfume Catalogue (12 Fragrances)
   --------------------------------------------------------------------------
   To customize a fragrance:
   - Edit `name`, `price` (in EUR), `size`, `family`, `description`,
     `topNotes`, `heartNotes`, `baseNotes`, or `image` below.
   - Keep image paths relative (e.g. "images/santal-cendre.jpg") so the site
     works cleanly on GitHub Pages under /maison-sillage/.
   ========================================================================== */

window.FRAGRANCE_FAMILIES = [
  "All",
  "Woody",
  "Floral",
  "Amber",
  "Citrus",
  "Aromatic"
];

window.MAISON_SILLAGE_PERFUMES = [
  {
    id: "santal-cendre",
    name: "Santal Cendré",
    price: 165,
    size: "50 ml",
    family: "Woody",
    concentration: "Eau de Parfum",
    featured: true,
    description:
      "Dry Mysore sandalwood warmed by charred cedar shavings and crushed cardamom husk.",
    topNotes: ["Guatemalan Cardamom", "Black Pepper", "Bergamot Zest"],
    heartNotes: ["Smoked Cedarwood", "Orris Butter", "Cypress Leaf"],
    baseNotes: ["Sandalwood", "Dry Vetiver", "White Musk"],
    image: "images/santal-cendre.jpg",
    alt: "Santal Cendré glass flacon with brushed bronze cap on travertine stone"
  },
  {
    id: "neroli-matin",
    name: "Néroli Matin",
    price: 185,
    size: "100 ml",
    family: "Citrus",
    concentration: "Eau de Parfum",
    featured: true,
    description:
      "Sun-warmed bitter orange blossom cut with crisp petitgrain and salt-washed linen.",
    topNotes: ["Bitter Orange Peel", "Calabrian Bergamot", "Petitgrain"],
    heartNotes: ["Tunisian Neroli", "Orange Blossom", "White Tea"],
    baseNotes: ["Clean Cedar", "Ambrette Seed", "Mineral Amber"],
    image: "images/neroli-matin.jpg",
    alt: "Néroli Matin fluted glass bottle next to a fresh bitter orange leaf"
  },
  {
    id: "ambre-fumee",
    name: "Ambre Fumée",
    price: 210,
    size: "50 ml",
    family: "Amber",
    concentration: "Extrait de Parfum",
    featured: true,
    description:
      "Resinous labdanum and aged benzoin veiled in quiet hearth smoke and bitter cacao.",
    topNotes: ["Pink Peppercorn", "Saffron Thread", "Elemi Resin"],
    heartNotes: ["Spanish Labdanum", "Incense Tear", "Roasted Cacao"],
    baseNotes: ["Siam Benzoin", "Madagascar Vanilla", "Smoked Guaiac"],
    image: "images/ambre-fumee.jpg",
    alt: "Ambre Fumée smoked amber apothecary flacon on dark walnut wood"
  },
  {
    id: "iris-poudre",
    name: "Iris Poudré",
    price: 175,
    size: "50 ml",
    family: "Floral",
    concentration: "Eau de Parfum",
    featured: true,
    description:
      "Cool Florentine iris root draped over raw silk, violet leaf, and pale suede.",
    topNotes: ["Angelica Seed", "Violet Leaf", "Aldehydes"],
    heartNotes: ["Florentine Iris Pallida", "Rose Centifolia", "Heliotrope"],
    baseNotes: ["Soft Suede", "White Sandalwood", "Tonka Bean"],
    image: "images/iris-poudre.jpg",
    alt: "Iris Poudré frosted glass perfume bottle resting on oatmeal linen"
  },
  {
    id: "vetiver-pluie",
    name: "Vétiver Pluie",
    price: 190,
    size: "100 ml",
    family: "Aromatic",
    concentration: "Eau de Parfum",
    featured: false,
    description:
      "Wet earth after an autumn downpour, anchored by Haitian vetiver root and crushed juniper.",
    topNotes: ["Crushed Juniper", "Grapefruit Rind", "Rain Accord"],
    heartNotes: ["Clary Sage", "Geranium Bourbon", "Angelica Root"],
    baseNotes: ["Haitian Vetiver", "Oakmoss", "Cedar Heart"],
    image: "images/vetiver-pluie.jpg",
    alt: "Vétiver Pluie olive glass perfume bottle on damp slate beside vetiver roots"
  },
  {
    id: "cedre-nocturne",
    name: "Cèdre Nocturne",
    price: 195,
    size: "50 ml",
    family: "Woody",
    concentration: "Extrait de Parfum",
    featured: false,
    description:
      "Dark Atlas cedar and black tea leaves steeped beside resinous pine needle.",
    topNotes: ["Black Tea", "Nutmeg", "Pine Needle"],
    heartNotes: ["Atlas Cedar", "Myrrh", "Roasted Chestnut"],
    baseNotes: ["Patchouli Leaf", "Birch Tar", "Labdanum"],
    image: "images/cedre-nocturne.svg",
    alt: "Cèdre Nocturne dark wood-toned glass flacon illustration"
  },
  {
    id: "figue-sauvage",
    name: "Figue Sauvage",
    price: 145,
    size: "100 ml",
    family: "Aromatic",
    concentration: "Eau de Toilette",
    featured: false,
    description:
      "Snapped green fig branches, milky sap, and sun-baked Mediterranean limestone.",
    topNotes: ["Crushed Fig Leaf", "Green Mandarin", "Galbanum"],
    heartNotes: ["Wild Fig Pulp", "Coconut Husk", "Violet"],
    baseNotes: ["Fig Wood", "White Cedar", "Hay Absolute"],
    image: "images/figue-sauvage.svg",
    alt: "Figue Sauvage botanical green fragrance flacon illustration"
  },
  {
    id: "rose-dargile",
    name: "Rose d’Argile",
    price: 170,
    size: "50 ml",
    family: "Floral",
    concentration: "Eau de Parfum",
    featured: false,
    description:
      "Terracotta-warmed Damask rose petals pressed against mineral clay and pink pepper.",
    topNotes: ["Pink Pepper", "Lychee Skin", "Rhubarb"],
    heartNotes: ["Damask Rose", "Peony", "Terracotta Accord"],
    baseNotes: ["Cashmere Wood", "Patchouli", "Ambergris Accord"],
    image: "images/rose-dargile.svg",
    alt: "Rose d’Argile warm clay-toned rounded flacon illustration"
  },
  {
    id: "bergamote-seche",
    name: "Bergamote Sèche",
    price: 135,
    size: "100 ml",
    family: "Citrus",
    concentration: "Eau de Cologne",
    featured: false,
    description:
      "Crisp Reggio bergamot rind dried over rosemary sprigs and salted driftwood.",
    topNotes: ["Reggio Bergamot", "Yuzu Zest", "Verbena"],
    heartNotes: ["Rosemary", "Green Tea", "Jasmine Sambac"],
    baseNotes: ["Driftwood", "Vetiver", "Crisp Ambrox"],
    image: "images/bergamote-seche.svg",
    alt: "Bergamote Sèche tall fluted citrus cologne flacon illustration"
  },
  {
    id: "oud-velours",
    name: "Oud Velours",
    price: 240,
    size: "50 ml",
    family: "Woody",
    concentration: "Extrait de Parfum",
    featured: false,
    description:
      "Smooth, rounded agarwood softened with plum skin, red saffron, and dark suede.",
    topNotes: ["Red Saffron", "Dark Plum", "Coriander Seed"],
    heartNotes: ["Turkish Rose", "Suede", "Black Cardamom"],
    baseNotes: ["Aged Oud", "Peru Balsam", "Sandalwood"],
    image: "images/oud-velours.svg",
    alt: "Oud Velours dark amber monolith flacon illustration"
  },
  {
    id: "tubereuse-nuit",
    name: "Tubéreuse Nuit",
    price: 180,
    size: "50 ml",
    family: "Floral",
    concentration: "Eau de Parfum",
    featured: false,
    description:
      "Creamy nocturnal tuberose tempered by green stem, ginger root, and smoked tea.",
    topNotes: ["Fresh Ginger", "Green Cardamom", "Mandarin"],
    heartNotes: ["Night Tuberose", "Ylang-Ylang", "Jasmine"],
    baseNotes: ["Smoked Lapsang", "Benzoin", "Creamy Sandalwood"],
    image: "images/tubereuse-nuit.svg",
    alt: "Tubéreuse Nuit frosted pearl glass flacon illustration"
  },
  {
    id: "encens-dore",
    name: "Encens Doré",
    price: 205,
    size: "100 ml",
    family: "Amber",
    concentration: "Eau de Parfum",
    featured: false,
    description:
      "Golden Omani frankincense lifted by honeyed immortelle and warm sunlit resin.",
    topNotes: ["Omani Frankincense", "Bitter Orange", "Cinnamon Bark"],
    heartNotes: ["Immortelle", "Myrrh", "Honeyed Beeswax"],
    baseNotes: ["Amber Resin", "Tonka Bean", "Cedarwood"],
    image: "images/encens-dore.svg",
    alt: "Encens Doré golden resin perfume flacon illustration"
  }
];
