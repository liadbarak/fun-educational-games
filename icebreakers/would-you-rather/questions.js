/* Hand-written would-you-rather question bank, grouped by theme. All questions are original. */
const WouldYouRatherData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    classic: unpack(`
      Would you rather be able to fly or be invisible?
      Would you rather live by the sea or in the mountains?
      Would you rather always be ten minutes early or always be exactly on time?
      Would you rather have more free time or more money?
      Would you rather explore space or the deep ocean?
      Would you rather never wait in line again or never hit a red light again?
      Would you rather be the best player on a losing team or the worst player on a winning team?
      Would you rather read minds or see one day into the future?
      Would you rather travel to the past or the future?
      Would you rather have a rewind button or a pause button for your life?
      Would you rather speak every language or play every instrument?
      Would you rather be famous or be the best friend of someone famous?
      Would you rather work four long days or five short ones?
      Would you rather always have summer or always have winter?
      Would you rather live without music or without movies?
      Would you rather have a photographic memory or never need sleep?
      Would you rather be a great singer or a great dancer?
      Would you rather take amazing photos or tell amazing stories?
      Would you rather have a personal chef or a personal driver?
      Would you rather know how everything works or why everything happens?
      Would you rather rewatch an old favorite or start a brand new show?
      Would you rather live in a treehouse or on a houseboat?
      Would you rather win the lottery or land your dream job?
      Would you rather always know the time without a clock or always know north without a compass?
      Would you rather give up social media or give up desserts for a year?
    `),
    funny: unpack(`
      Would you rather have spaghetti for hair or sweat maple syrup?
      Would you rather talk like a pirate for a year or quack at the end of every sentence?
      Would you rather have a dragon the size of a hamster or a hamster the size of a dragon?
      Would you rather wear shoes on your hands or gloves on your feet for a day?
      Would you rather only whisper or only shout for a week?
      Would you rather sneeze glitter or hiccup bubbles?
      Would you rather have a tail that wags when you're happy or ears that flap when you're excited?
      Would you rather always sing instead of speaking or dance everywhere you walk?
      Would you rather have permanent clown makeup or a permanent jester hat?
      Would you rather smell like cheese or have everything you eat taste like mint?
      Would you rather ride an ostrich to work or a giant tortoise?
      Would you rather laugh at everything or cry during every commercial?
      Would you rather have fingers as long as legs or legs as short as fingers?
      Would you rather be followed by dramatic music or a laugh track?
      Would you rather only walk backwards or only hop on one foot?
      Would you rather have a belly button that plays music or a nose that glows in the dark?
      Would you rather speak in rhymes or ask everything as a question?
      Would you rather wear a superhero cape to every meeting or a crown to every meal?
      Would you rather have teeth that change color with your mood or hair that stands up when you fib?
      Would you rather be chased by one angry goose or carry it everywhere for a day?
      Would you rather eat soup with a fork or cereal with chopsticks?
      Would you rather have a pet rock that judges you or a plant that gossips?
      Would you rather slip on a banana peel once a week or get rained on every Monday?
      Would you rather yodel every morning or beatbox every night?
      Would you rather have a voice that echoes or footsteps that squeak?
    `),
    food: unpack(`
      Would you rather give up pizza or give up chocolate forever?
      Would you rather eat only sweet food or only salty food for a month?
      Would you rather have unlimited ice cream or unlimited french fries?
      Would you rather drink everything through a straw or eat everything with a spoon?
      Would you rather eat breakfast for dinner or dinner for breakfast every day?
      Would you rather never eat cheese again or never eat bread again?
      Would you rather have a bottomless snack drawer or a fridge that restocks itself?
      Would you rather eat the same perfect meal forever or a different mediocre meal every day?
      Would you rather give up coffee or give up juice?
      Would you rather eat pancakes or waffles for the rest of your life?
      Would you rather have every meal cooked by a chef or never have to do dishes again?
      Would you rather eat a whole lemon or a raw onion?
      Would you rather put ketchup on everything or never use sauce again?
      Would you rather eat only hot food or only cold food?
      Would you rather have dessert before dinner or breakfast at midnight?
      Would you rather give up fruit or give up vegetables for a year?
      Would you rather eat tacos or sushi every Friday forever?
      Would you rather have popcorn that never runs out or a chocolate fountain in your kitchen?
      Would you rather eat soup every day in summer or ice cream every day in winter?
      Would you rather never taste spicy food again or never taste sour food again?
      Would you rather bake amazing cakes or grill the perfect burger?
      Would you rather eat with your hands forever or wear oven mitts at every meal?
      Would you rather have a garden that grows candy or a tree that grows pizza?
      Would you rather drink only water or only smoothies?
      Would you rather eat crunchy or smooth peanut butter for life?
    `),
    classroom: unpack(`
      Would you rather have recess all day or no homework all year?
      Would you rather be the teacher for a day or the principal for a week?
      Would you rather have a talking backpack or flying sneakers?
      Would you rather take a field trip to the moon or to the bottom of the sea?
      Would you rather read every book in the library or write one famous book?
      Would you rather have a classroom pet dinosaur or a classroom robot?
      Would you rather be amazing at math or amazing at drawing?
      Would you rather have a desk that does your homework or a pencil that never breaks?
      Would you rather have school in a castle or on a spaceship?
      Would you rather know every answer or always choose the game in gym class?
      Would you rather have a locker that leads to a secret room or a desk with a hidden snack drawer?
      Would you rather speak every language at school or talk to animals at recess?
      Would you rather have summer break twice a year or a three-day weekend every week?
      Would you rather be the fastest runner in school or the best at every board game?
      Would you rather have art class every day or music class every day?
      Would you rather ride a zip line to school or a water slide home?
      Would you rather have a teacher who is a wizard or a classmate who is a superhero?
      Would you rather never forget anything you read or never misspell a word?
      Would you rather build the tallest tower or dig the deepest tunnel?
      Would you rather have lunch with your favorite author or your favorite athlete?
      Would you rather do a science experiment every day or a treasure hunt every Friday?
      Would you rather have glow-in-the-dark notebooks or color-changing pens?
      Would you rather be able to pause recess or fast-forward tests?
      Would you rather present in front of the whole school or sing in front of your class?
      Would you rather learn to code a game or learn to pilot a drone?
    `)
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = WouldYouRatherData;
