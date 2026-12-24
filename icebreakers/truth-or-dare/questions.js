/* Hand-written truth-or-dare bank. All prompts are original, family-friendly and safe to do indoors. */
const TruthOrDareData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const kinds = Object.freeze({
    truth: unpack(`
      What is the last song you sang out loud when nobody was listening?
      What snack could you never agree to share?
      What is the most useless thing you own and still love?
      Who was your hero when you were little?
      What app do you open first every morning?
      Which emoji do you use far more than you should?
      What popular food do you secretly dislike?
      What did your worst haircut look like?
      What is your comfort TV show that you rewatch?
      What chore do you avoid the longest?
      What is the silliest thing you are afraid of?
      What was the last thing you searched for online?
      What nickname did you have as a kid?
      What is the strangest compliment you have ever received?
      What is one rule from your childhood home you still follow?
      What small talent are you weirdly proud of?
      What is the most embarrassing song you know every word of?
      What do you always order even when you plan to try something new?
      What is the longest you have kept a plant alive?
      What is one thing on your desk that would confuse a visitor?
      What fashion choice from your past would you defend to this day?
      What is the first thing you would buy if money did not matter?
      What is your most unnecessary phone habit?
      What smell instantly takes you back to childhood?
      What is the laziest meal you have ever made and eaten proudly?
      What board game turns you unreasonably competitive?
      What is one thing you pretended to understand for years?
      Which cartoon character did you want to be?
      What is the worst gift you have ever given?
      What do you always forget to pack when traveling?
      What sound or noise do you find weirdly satisfying?
      What is the most dramatic thing you have done to avoid a phone call?
      What hobby did you quit after two weeks?
      What is your unpopular food combination that actually works?
      What movie made you cry that you never admit to?
      What is the oldest thing in your fridge right now, honestly?
      What would the title of your autobiography be?
      What is one habit you picked up from a friend without noticing?
      What is the pettiest thing you have ever been annoyed about?
      What imaginary award do you deserve this week?
      What is the weirdest thing you have ever eaten willingly?
      What is one thing you do differently when nobody is home?
      What game or sport do you pretend to enjoy watching?
      What is the most overpriced thing you keep buying anyway?
      What word can you never spell right on the first try?
      What is your go-to excuse for leaving early?
      What is the longest line you have ever waited in, and was it worth it?
      What tiny luxury improves your whole day?
      What is one thing from your childhood bedroom you wish you still had?
      What is the most random fact you know by heart?
    `),
    dare: unpack(`
      Do ten jumping jacks while narrating them like a sports commentator.
      Talk in a robot voice until your next turn.
      Sing everything you say for the next two minutes.
      Let the group invent a dramatic new name for you and use it all round.
      Act out your morning routine in fast motion without speaking.
      Hold a serious face while the group tries to make you laugh for thirty seconds.
      Speak in rhymes for the next three sentences.
      Do your best impression of a news anchor reporting on this game.
      Balance on one foot until your next turn.
      Let the person on your left draw something on your hand with a pen.
      Say the alphabet backwards as fast as you can.
      Give a one-minute speech about why socks are the best invention.
      Pretend to be a tour guide and present the room you are in.
      Dance with no music for fifteen seconds.
      Talk like a pirate until your next turn.
      Make up a short commercial for the object on your right.
      Let the group choose a silly walk and cross the room with it.
      Whisper everything you say until your next turn.
      Act like a cat for one minute.
      Try to lick your elbow, seriously, for ten seconds.
      Tell a story about a potato like it is breaking news.
      Do your best slow-motion action scene for twenty seconds.
      Compliment every player in the room in one breath.
      Pretend the floor is lava until your next turn.
      Draw a self-portrait in thirty seconds with your eyes closed, then show it.
      Speak with an invented accent until your next turn.
      Make the sound of five different animals and let the group guess them.
      Recite a nursery rhyme as dramatically as you can.
      Act out washing an invisible elephant.
      Let the group pose you like a statue and hold it for twenty seconds.
      Spell your full name with your elbow in the air.
      Pretend to host a cooking show using whatever is within reach.
      Give the weather forecast for an imaginary planet.
      Clap a rhythm and keep it going while answering one question.
      Walk across the room with a book balanced on your head.
      Hum a song and let the group guess it in thirty seconds.
      Introduce yourself to the group as if you were your own grandparent.
      Do twenty seconds of air guitar with full commitment.
      Describe your day so far in the style of a nature documentary.
      Laugh in three completely different ways.
      Pretend your hand is a puppet and let it answer the next question.
      March like a drum major around the room once.
      Say a tongue twister three times fast without stopping.
      Freeze like a mannequin whenever anyone says your name, until your next turn.
      Order an imaginary pizza using only gestures while the group guesses the toppings.
      Count to ten in a made-up language and make it sound natural.
      Give an acceptance speech for the award of Best Player in This Room.
      Do your best impression of someone waking up very grumpy.
      Pretend to be stuck inside an invisible box for twenty seconds.
      Tell the group a bedtime story about a brave little spoon in under a minute.
    `)
  });
  return Object.freeze({kinds});
})();
if (typeof module !== 'undefined') module.exports = TruthOrDareData;
