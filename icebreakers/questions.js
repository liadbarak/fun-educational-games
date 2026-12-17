/* Hand-written icebreaker question bank, grouped by setting. All questions are original. */
const IcebreakerData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    'getting-to-know': unpack(`
      What's a small thing that instantly makes your day better?
      What hobby would you pick up if time and money didn't matter?
      What's the best meal you've ever had, and where was it?
      Are you an early bird or a night owl?
      What's one place you've visited that surprised you?
      What did you want to be when you were ten years old?
      What's a food you refuse to eat, no matter what?
      What's the last song you played on repeat?
      If you could live in any city for a year, which would you choose?
      What's a skill you taught yourself?
      What's your go-to comfort movie or show?
      Do you prefer mountains, beaches, or cities?
      What's the best piece of advice you've ever received?
      What's something you collected as a kid?
      What's your favorite way to spend a rainy day?
      If you had a free afternoon tomorrow, how would you spend it?
      What's a talent you have that few people know about?
      What was your very first job?
      What's one thing on your bucket list?
      Coffee, tea, or neither?
      What's the most beautiful place you've ever seen?
      What's a tradition from your family that you love?
      If you could have dinner with anyone from history, who would it be?
      What book or podcast would you recommend to anyone?
      What's your favorite season, and why?
      What's something new you tried this year?
      If you won a free vacation, where would you go first?
      What's a smell that brings back a strong memory?
      What's your favorite board game or card game?
      What's one thing you're looking forward to this month?
    `),
    work: unpack(`
      What's the best team you've ever been part of, and what made it work?
      What's one tool or app you can't work without?
      What's your favorite way to take a break during the workday?
      What did you learn in a past job that still helps you today?
      Do you do your best thinking in the morning or at night?
      What's one small win you had this week?
      If you could swap jobs with anyone for a day, whose would you pick?
      What's the most useful skill you've learned at work?
      What's your ideal way to start a Monday?
      What's one thing that always makes a meeting better?
      What's the most unusual thing on or near your desk right now?
      What's a project you're proud of, big or small?
      What did you spend your very first paycheck on?
      If your job had a theme song, what would it be?
      What's the best piece of career advice you've received?
      Would you rather work from a beach house or a mountain cabin?
      What's one thing you wish you'd learned earlier in your career?
      What's your favorite kind of work snack?
      What energizes you more, starting a project or finishing one?
      What's a work habit you're trying to build right now?
      If you could automate one part of your day, what would it be?
      What's the strangest job you've ever had or heard of?
      What's something a teammate did recently that you appreciated?
      How do you celebrate finishing a big task?
      What's one thing people would be surprised to learn about your work?
      If your team had a mascot, what should it be?
      What's your favorite question to ask when meeting someone new at work?
      What's your go-to lunch on a busy day?
      Do you organize ideas with whiteboards, sticky notes, or digital lists?
      What's one goal you're excited about right now?
    `),
    funny: unpack(`
      What's the weirdest food combination you secretly enjoy?
      If animals could talk, which species would be the rudest?
      What's a ridiculous fact you know for no good reason?
      If your life had a laugh track, when would it play the most?
      What's the funniest thing a kid has ever said to you?
      If you were a kitchen appliance, which one would you be?
      What's the most embarrassing song you know all the words to?
      What would your superhero name be, based on your worst habit?
      If you had to eat one food every day for a year, what would you pick?
      What's the silliest reason you've ever been late?
      If your pet could review you, what would the review say?
      What's the worst haircut you've ever had?
      Would you rather fight one horse-sized duck or a hundred duck-sized horses?
      What's a word you always misspell or mispronounce?
      If you opened a terrible restaurant, what would it be called?
      What's the strangest thing you've ever looked up online?
      If socks could complain, what would yours say?
      What's the most useless talent you have?
      If people made up a legend about you, what would it claim?
      What's the funniest misunderstanding you've ever been part of?
      If you could rename any animal, what new name would you give it?
      What's something you did as a kid that made no sense at all?
      Which emoji do you use far too often?
      If your fridge could talk, what would it judge you for?
      What's the worst advice you've ever followed?
      If you had a warning label, what would it say?
      What's a movie everyone loves that you just don't get?
      What would be the worst possible name for a boat?
      If you turned into a vegetable, which one would you be, and why?
      What's the most dramatic thing you've done to avoid a tiny inconvenience?
    `),
    deep: unpack(`
      What's a belief you held strongly that you've since changed?
      What does a perfect ordinary day look like for you?
      What's something you're still learning to accept about yourself?
      Who has shaped the way you see the world the most?
      What would you do differently if nobody judged you?
      What's a moment that changed the direction of your life?
      What do you hope people say about you when you're not in the room?
      Which matters more to you right now, comfort or growth?
      What's a question you wish people asked you more often?
      When do you feel most like yourself?
      What's a fear you've outgrown?
      What part of your younger self do you miss?
      What does success mean to you, in one sentence?
      What's something you've forgiven that was hard to forgive?
      If you could know one truth about the future, would you want to?
      What's a compliment you've never forgotten?
      What are you more grateful for this year than last year?
      What's a hard lesson you're glad you learned early?
      What do you value most in a friendship?
      If your life were a book, what would this chapter be called?
      What's something you do purely for yourself?
      What keeps you going on difficult days?
      What's one thing you'd tell your teenage self?
      How do you want to be remembered?
      What's a risk you're glad you took?
      What does home mean to you?
      What's something beautiful you noticed recently?
      If you had a whole year to do anything, what would you do?
      What's a promise you've made to yourself?
      When was the last time you felt truly proud of yourself?
    `),
    classroom: unpack(`
      If you could add one subject to school, what would it be?
      What's your favorite thing to do after school?
      If you wrote a book, what would it be about?
      What animal would make the best classroom pet?
      What's the coolest thing you've learned this year?
      If you could visit any planet, which would you choose?
      What would you build if you had endless building blocks?
      What's your favorite word, and why do you like it?
      If your backpack could hold anything, what would you carry?
      What job sounds the most fun to you?
      If you could be any character from a book, who would you be?
      What's something you can teach the class in one minute?
      Would you rather explore the ocean or outer space?
      What's the best field trip you can imagine?
      If you invented a holiday, what would it celebrate?
      What's your favorite thing to draw?
      If you could talk to one animal, which would you pick?
      What superpower would be most useful at school?
      What's a game you could play forever?
      If you opened a store, what would it sell?
      What's the most interesting place you've ever visited?
      If you made a new ice cream flavor, what would be in it?
      What's something kind someone did for you recently?
      Would you rather be super fast or super strong?
      What song always puts you in a good mood?
      If your shoes could take you anywhere, where would you go?
      What's your favorite part of the school day?
      If you could design the playground, what would you add?
      What three things would you bring to a desert island?
      What do you want to learn how to do this year?
    `)
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = IcebreakerData;
