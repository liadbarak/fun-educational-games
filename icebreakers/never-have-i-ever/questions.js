/* Hand-written never-have-i-ever statement bank, grouped by theme. All statements are original and family-friendly. */
const NeverHaveIEverData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    classic: unpack(`
      Never have I ever stayed awake all night.
      Never have I ever been camping in a tent.
      Never have I ever flown in an airplane.
      Never have I ever sung karaoke in front of strangers.
      Never have I ever ridden a horse.
      Never have I ever been on television.
      Never have I ever run a race longer than five kilometers.
      Never have I ever kept a diary for a whole year.
      Never have I ever learned to juggle.
      Never have I ever been to a concert alone.
      Never have I ever won a trophy or a medal.
      Never have I ever swum in the ocean at night.
      Never have I ever climbed a mountain.
      Never have I ever missed a flight.
      Never have I ever locked myself out of my home.
      Never have I ever fallen asleep at the movies.
      Never have I ever seen snow falling in person.
      Never have I ever planted a tree.
      Never have I ever finished a whole book in one day.
      Never have I ever been stuck in an elevator.
      Never have I ever traveled to another country.
      Never have I ever milked a cow.
      Never have I ever slept under the stars.
      Never have I ever written a letter and sent it by post.
      Never have I ever gone a whole week without my phone.
    `),
    funny: unpack(`
      Never have I ever waved back at someone who was waving at someone else.
      Never have I ever talked to my pet in a special voice.
      Never have I ever walked into a glass door.
      Never have I ever pretended to know a song and mumbled the words.
      Never have I ever worn a shirt inside out all day without noticing.
      Never have I ever laughed at the wrong moment and turned it into a cough.
      Never have I ever searched for my phone while holding it.
      Never have I ever practiced an argument in the shower.
      Never have I ever pushed a door that said pull.
      Never have I ever danced when I thought nobody was watching.
      Never have I ever called a teacher mom or dad.
      Never have I ever sent a message to the wrong person.
      Never have I ever tripped over absolutely nothing.
      Never have I ever taken a photo of food before eating it.
      Never have I ever talked to myself out loud in public.
      Never have I ever worn mismatched socks on purpose.
      Never have I ever forgotten someone's name while introducing them.
      Never have I ever blamed the dog for something I did.
      Never have I ever rehearsed what to say before a phone call.
      Never have I ever gotten lost inside a shopping mall.
      Never have I ever tried to open the wrong car in a parking lot.
      Never have I ever cried during a cartoon.
      Never have I ever eaten something right after dropping it on the floor.
      Never have I ever snorted while laughing.
      Never have I ever answered a text in my head and never actually sent it.
    `),
    food: unpack(`
      Never have I ever eaten pizza for breakfast.
      Never have I ever tried sushi.
      Never have I ever burned toast twice in a row.
      Never have I ever eaten an entire pizza by myself.
      Never have I ever put pineapple on pizza on purpose.
      Never have I ever had coffee after midnight.
      Never have I ever baked bread from scratch.
      Never have I ever eaten dessert before dinner.
      Never have I ever tried a food just because it looked good online.
      Never have I ever mixed two drinks together to invent a new one.
      Never have I ever eaten cereal without milk.
      Never have I ever finished a family-size bag of snacks alone.
      Never have I ever pretended to like a meal someone cooked for me.
      Never have I ever eaten the same lunch every day for a week.
      Never have I ever dipped fries in a milkshake.
      Never have I ever grown a vegetable and eaten it.
      Never have I ever tried a chili that was too hot to finish.
      Never have I ever eaten breakfast food for dinner.
      Never have I ever dropped my ice cream right after buying it.
      Never have I ever licked the bowl after baking.
      Never have I ever ordered the same dish at a restaurant every single time.
      Never have I ever eaten watermelon with salt.
      Never have I ever cooked a meal using only a microwave.
      Never have I ever hidden snacks so I would not have to share.
      Never have I ever tasted food straight from the pot while cooking.
    `),
    classroom: unpack(`
      Never have I ever forgotten my homework at home.
      Never have I ever read a book under my desk during class.
      Never have I ever been the first one to finish a test.
      Never have I ever raised my hand and then forgotten my answer.
      Never have I ever won a school competition.
      Never have I ever acted in a school play.
      Never have I ever fallen asleep in class.
      Never have I ever doodled through an entire lesson.
      Never have I ever been picked first for a team in gym class.
      Never have I ever packed my bag on the morning of school instead of the night before.
      Never have I ever studied for a test on the bus.
      Never have I ever gotten a perfect score on a spelling test.
      Never have I ever lost a library book.
      Never have I ever been on an overnight school trip.
      Never have I ever played an instrument in front of the whole school.
      Never have I ever traded my snack at lunch.
      Never have I ever forgotten which classroom to go to.
      Never have I ever used a word in an essay without knowing what it meant.
      Never have I ever finished homework during the break right before class.
      Never have I ever made a paper airplane during class.
      Never have I ever volunteered to solve a problem on the board.
      Never have I ever laughed so hard in class that I got the hiccups.
      Never have I ever spilled a whole pencil case on the floor mid-lesson.
      Never have I ever memorized a poem for school.
      Never have I ever helped a classmate study for a test.
    `)
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = NeverHaveIEverData;
