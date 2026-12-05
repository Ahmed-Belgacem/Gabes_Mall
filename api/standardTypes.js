const standardTypes = {
  Food: {
    fast_food: ["Sandwich", "Makloub", "Tabouna", "Baguette", "Mlawi", "Pizza", "Boisson"],
    restaurant: ["Les Entrees", "Sandwich", "Plats", "Boisson"],
    patisserie: ["Croissants", "Gateau", "Biscuit", "Sales"],
    creperie: ["Jwajem", "Crep", "Glass"],
  },
  Clothes: {
    male: ["Pants", "Tshirt", "Shoes", "Short", "Jacket", "Chemise"],
    female: ["Shoes", "Pants", "Robe", "Tshirt", "Jacket", "Chemise"],
    boy: ["Pants", "Tshirt", "Shoes", "Short", "Jacket", "Chemise"],
    girl: ["Robe", "Pants", "Shoes", "Jacket", "Tshirt", "Chemise"],

  },
  Electronics: {
    mobile: ["Tablet", "Phone", "Charge Cables", "Cables", "Earphones", "Smartwatches"]  },
};

module.exports = standardTypes;