/* Hand-written most-likely-to bank. All questions are original, kind and family-friendly:
   fun to point at someone for, never embarrassing to be picked for. */
const MostLikelyToData = (() => {
  const unpack = text => Object.freeze(text.trim().split('\n').map(line => line.trim()).filter(Boolean));
  const categories = Object.freeze({
    funny: unpack(`
      Who is most likely to forget their own birthday?
      Who is most likely to laugh at the wrong moment?
      Who is most likely to get lost with a map in their hand?
      Who is most likely to talk to a pet like a person?
      Who is most likely to trip over nothing at all?
      Who is most likely to sing loudly in the shower?
      Who is most likely to wave back at someone waving to the person behind them?
      Who is most likely to fall asleep during a movie they picked?
      Who is most likely to burn water?
      Who is most likely to lose their phone while holding it?
      Who is most likely to laugh at their own joke before telling it?
      Who is most likely to put something in a safe place and never find it again?
      Who is most likely to practice an argument in the mirror?
      Who is most likely to cry at a commercial?
      Who is most likely to take forty photos of the same sunset?
      Who is most likely to talk through an entire movie?
      Who is most likely to become famous for something ridiculous?
      Who is most likely to win a staring contest with a cat?
      Who is most likely to apologize to furniture after bumping into it?
      Who is most likely to order the same meal at every restaurant?
      Who is most likely to forget why they walked into a room?
      Who is most likely to narrate their own life out loud?
      Who is most likely to dance when they think nobody is watching?
      Who is most likely to set six alarms and sleep through all of them?
      Who is most likely to check how a word is spelled and still spell it wrong?
      Who is most likely to eat dessert before dinner?
      Who is most likely to adopt the first lost animal they meet?
      Who is most likely to tell a story that gets longer every time?
      Who is most likely to win a game they are playing for the first time?
      Who is most likely to get a song stuck in everyone's head on purpose?
    `),
    work: unpack(`
      Who is most likely to answer email at midnight?
      Who is most likely to schedule a meeting about a meeting?
      Who is most likely to keep every slide from every old deck?
      Who is most likely to fix the printer when nobody else can?
      Who is most likely to bring snacks for the whole team?
      Who is most likely to say quick question and then talk for an hour?
      Who is most likely to join the call on mute and start talking?
      Who is most likely to have a thousand unread emails and zero worries?
      Who is most likely to color-code everything they own?
      Who is most likely to volunteer first for anything?
      Who is most likely to remember everyone's coffee order?
      Who is most likely to turn a two-line update into a presentation?
      Who is most likely to be typing a reply before the question ends?
      Who is most likely to name every document final version two?
      Who is most likely to win employee of the month twice in a row?
      Who is most likely to start a friendly office competition?
      Who is most likely to keep a plant alive on their desk for years?
      Who is most likely to know every keyboard shortcut?
      Who is most likely to arrive early just for the quiet?
      Who is most likely to laugh hardest at the team inside joke?
      Who is most likely to make the new person feel welcome on day one?
      Who is most likely to defend their lunch leftovers fiercely?
      Who is most likely to have the messiest desk and know where everything is?
      Who is most likely to suggest one more small change right at the deadline?
      Who is most likely to become the boss one day?
      Who is most likely to write the longest meeting notes?
      Who is most likely to celebrate every tiny win?
      Who is most likely to work from the comfiest chair in the building?
      Who is most likely to remember a detail everyone else forgot?
      Who is most likely to organize the office party?
    `),
    school: unpack(`
      Who is most likely to finish the test first?
      Who is most likely to forget their homework at home?
      Who is most likely to become a teacher one day?
      Who is most likely to read a whole book in one evening?
      Who is most likely to make the class laugh?
      Who is most likely to win a science fair?
      Who is most likely to ask the question everyone was thinking?
      Who is most likely to know the answer and never raise their hand?
      Who is most likely to turn a group project into a one-person show?
      Who is most likely to befriend the school librarian?
      Who is most likely to write the longest essay ever assigned?
      Who is most likely to lose their pencil five times a day?
      Who is most likely to remember every classmate's birthday?
      Who is most likely to start a new club?
      Who is most likely to be picked first in gym class?
      Who is most likely to recite the whole poem from memory?
      Who is most likely to draw on every page of their notebook?
      Who is most likely to trade their whole lunch for dessert?
      Who is most likely to win the spelling bee?
      Who is most likely to make friends on the first day?
      Who is most likely to keep every test they ever passed?
      Who is most likely to volunteer to feed the class pet?
      Who is most likely to finish a book series in a weekend?
      Who is most likely to invent a new playground game?
      Who is most likely to become class president?
      Who is most likely to help a classmate with homework?
      Who is most likely to sharpen ten pencils before every test?
      Who is most likely to sing in the school talent show?
      Who is most likely to know every fact about dinosaurs?
      Who is most likely to grow up to write books?
    `),
  });
  return Object.freeze({categories});
})();
if (typeof module !== 'undefined') module.exports = MostLikelyToData;
