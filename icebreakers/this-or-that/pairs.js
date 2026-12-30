/* Hand-written this-or-that bank. All pairs are original, quick-fire noun or
   habit choices — no scenarios (those live in Would You Rather) and nothing
   anyone would mind answering out loud. */
const ThisOrThatData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    food: unpack(`
      Coffee or tea?
      Pizza or burgers?
      Sweet or salty?
      Chocolate or vanilla?
      Pancakes or waffles?
      Cake or ice cream?
      Big breakfast or big dinner?
      Soup or salad?
      Rice or noodles?
      Apples or bananas?
      Ketchup or mayonnaise?
      Crunchy or chewy?
      Spicy or mild?
      Tacos or sushi?
      Juice or smoothie?
      Popcorn or chips?
      Cheese board or dessert tray?
      Hot chocolate or iced coffee?
      Cooking at home or ordering in?
      Fresh bread or fresh cookies?
      Strawberries or watermelon?
      Pasta or potatoes?
      Pickles or olives?
      Sandwich or wrap?
      Restaurant table or picnic blanket?
      Donuts or muffins?
      Honey or jam?
      Grilled or fried?
      Lemonade or iced tea?
      Second helping or dessert?
    `),
    fun: unpack(`
      Beach or mountains?
      Summer or winter?
      Early bird or night owl?
      Books or movies?
      Cats or dogs?
      City or countryside?
      Camping or hotel?
      Singing or dancing?
      Board games or video games?
      Rain on the window or snow on the ground?
      Sunrise or sunset?
      Texting or calling?
      Window seat or aisle seat?
      Rollercoasters or water slides?
      Museums or street markets?
      Comedy or mystery?
      Fuzzy socks or barefoot?
      Bath or shower?
      Planning ahead or improvising?
      Big party or small dinner?
      Road trip or flight?
      Drawing or photography?
      Puzzles or trivia?
      Live music or playlists?
      New places or favorite places?
      Stargazing or cloud watching?
      Sneakers or sandals?
      Gold or silver?
      Theme park or zoo?
      Saving up or treating yourself?
    `),
    work: unpack(`
      Email or quick meeting?
      Morning meetings or afternoon meetings?
      Whiteboard or sticky notes?
      Desk by the window or desk by the wall?
      Headphones on or quiet room?
      Group project or solo project?
      Presentations or written reports?
      Math class or art class?
      History or science?
      Pen or pencil?
      Paper notes or digital notes?
      Early start or late finish?
      Standing desk or comfy chair?
      Tidy desk or creative mess?
      Short breaks or one long break?
      Home office or shared office?
      Starting a project or finishing a project?
      Brainstorming or organizing?
      Spreadsheets or slides?
      Front row or back row?
      Gym class or music class?
      Homework first or homework later?
      Multiple choice or essay questions?
      Field trip or class party?
      Teaching or learning?
      Big ideas or small details?
      To-do lists or reminders?
      Quiet library or busy cafe?
      Keyboard shortcuts or mouse clicks?
      One big screen or two small screens?
    `),
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = ThisOrThatData;
