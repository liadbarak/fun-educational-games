/* Hand-written drawing word bank. All words are original picks, concrete and family-friendly:
   everything here can be drawn with simple lines and guessed by a mixed-age group. */
const DrawingWordsData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    easy: unpack(`
      Sun
      House
      Cat
      Tree
      Fish
      Car
      Star
      Ball
      Apple
      Boat
      Dog
      Moon
      Flower
      Clock
      Chair
      Pizza
      Snowman
      Kite
      Ladder
      Rainbow
      Glasses
      Candle
      Umbrella
      Balloon
      Butterfly
      Ice cream
      Pencil
      Cloud
      Turtle
      Cupcake
    `),
    hard: unpack(`
      Lighthouse
      Escalator
      Windmill
      Waterfall
      Scarecrow
      Submarine
      Volcano
      Telescope
      Drawbridge
      Hammock
      Jellyfish
      Fireworks
      Igloo
      Compass
      Fountain
      Treasure map
      Roller coaster
      Hot air balloon
      Vacuum cleaner
      Porcupine
      Avalanche
      Greenhouse
      Anchor
      Maze
      Seahorse
      Juggler
      Orchestra
      Quicksand
      Stilts
      Beehive
    `),
    actions: unpack(`
      Swimming
      Climbing
      Juggling
      Sneezing
      Fishing
      Dancing
      Skating
      Yawning
      Painting
      Whistling
      Stretching
      Tiptoeing
      Cartwheeling
      Shivering
      Rowing
      Hiking
      Baking
      Clapping
      Marching
      Floating
      Digging
      Bouncing
      Skipping
      Waving
      Balancing
      Knitting
      Surfing
      Stargazing
      Cheering
      Daydreaming
    `),
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = DrawingWordsData;
