/* Hand-written category prompts for letter-based list games. All prompts are original,
   family-friendly and answerable for most letters of the classic 20-letter game die. */
const CategoryGameData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const themes = Object.freeze({
    classic: unpack(`
      Boys' names
      Girls' names
      Cities
      Countries
      Animals
      Things in a kitchen
      Things in a park
      Jobs
      Hobbies
      Sports
      Movie titles
      Song titles
      Famous people
      Things that are cold
      Things that are round
      Clothing items
      Body parts
      School subjects
      Musical instruments
      Things at the beach
      Tools
      Flowers
      Trees
      Birds
      Insects
      Board games
      TV shows
      Vehicles
      Things in a bathroom
      Words with double letters
    `),
    food: unpack(`
      Fruits
      Vegetables
      Desserts
      Breakfast foods
      Drinks
      Ice cream flavors
      Pizza toppings
      Sandwich fillings
      Herbs and spices
      Cheeses
      Soups
      Snacks
      Candy
      Things in a fridge
      Kitchen utensils
      Baked goods
      Salad ingredients
      Street foods
      Picnic foods
      Party snacks
      Seafood
      Sauces
      Cereals
      Cakes
      Berries
      Nuts and seeds
      Juices
      Foods you eat with your hands
      Foods that are spicy
      Soft drinks and sodas
    `),
    kids: unpack(`
      Colors
      Shapes
      Zoo animals
      Pets
      Farm animals
      Toys
      Cartoon characters
      Storybook characters
      Playground games
      Superpowers
      Dinosaurs
      Sea creatures
      Things in a classroom
      Things in a backpack
      Fairy-tale characters
      Party games
      Things that fly
      Things that are yellow
      Things that make noise
      Things in space
      Weather words
      Camping items
      Things in a treehouse
      Magical creatures
      Nursery rhymes
      Games you play outside
      Things that are green
      Animals with four legs
      Things you can draw
      Things that bounce
    `),
  });
  // The classic category-game die uses these twenty letters (no Q, U, V, X, Y, Z).
  const letters = Object.freeze('ABCDEFGHIJKLMNOPRSTW'.split(''));
  return Object.freeze({themes, letters});
})();
if (typeof module !== 'undefined') module.exports = CategoryGameData;
