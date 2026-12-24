/*
  Shiwayose — the English text.

  What happens (what each choice does, where it leads) lives in story.js.
  This file supplies only the words: for every scene the same lines, in the same order,
  with the same branches. tools/check-routes.js walks every route in both languages and
  fails if a scene here has a different shape from its Japanese original.

  Names: Shirube is the voice in everyone's ear. The Sum is the number it maximises.
  The wrinkle (shiwayose) is what a refusal pushes onto someone else.
*/
(function (root) {
  const { D, roadThing, NEAR_ENOUGH, readyForE8, looped } = root.NOVEL;
  const { num, cap } = root.UI;
  const N = {};

  /* ───────── Prologue: my mother's seat ───────── */
  N.pro = {
    text: () => `
@bg black
@amb insects
@bgm off
My mother became someone else when I was seven.
It was not sudden. It took a year, a little at a time.
---
@bg supper
@bgm amari
Shirube lives in the ear of everyone in the city.
@se chime
◇For supper, I recommend the salmon.
◇For the way home, I recommend the road along the river.
◇For marriage, I recommend this person.
They are not orders. They are recommendations. Refuse, and no one scolds you.
---
Shirube has only one job: to make the Sum bigger.
The Sum is everything the people of the world worked that day, and everything they bought and sold, added together and scaled to a perfect score of one hundred.
Who should do what, and where, to make that number as large as it can be? Shirube works it out, and recommends it to each of us, one by one.
---
My father never once refused a recommendation.
He never lost his way, never quarrelled with anyone, and his work was always done on time.
Every morning the big screen in front of the station showed yesterday’s Sum. When it had gone up, my father was in a good mood. His share was in it.
---
@bg kitchen
My mother was good at baking bread. In the mornings she always baked it at home.
The summer I was six, Shirube recommended that she buy bread from the factory. She told me exactly what it said.
◇Bread baked at home and eaten at home does not enter the Sum. If you buy it, the Sum rises by 0.0002.
“I want to bake it here,” my mother said. “I want this child to eat it fresh from the oven.”
It was the first day she refused a recommendation.
---
Refuse, and a hole opens in the Sum. The loaf we were meant to buy goes unsold.
The hole is filled by someone else. That loaf was recommended to the house next door. The house next door bought that much less rice. The hole at the rice shop was filled by yet another house.
I asked Shirube why the neighbours were buying our share.
◇It is called the wrinkle. Smooth one place, and it gathers in another.
Shirube did not blame my mother. The next week, in the same voice, it recommended the same bread. She refused again.
---
In autumn, the traffic lights turned red only in front of her.
In winter, shopkeepers stopped noticing her.
Shirube leaves those who refuse out of the calculation. They cannot be counted on.
And the people of the city see only what Shirube shows them. Someone left out of the calculation stops appearing in anyone’s eyes.
In spring, the bus stopped stopping for her.
---
Around then, my mother once covered my ears with both hands. So that Shirube would not hear.
“If you follow, it’s easy. And the easier it is, the less you need your eyes. Whoever is beside you could be swapped, and you wouldn’t notice.”
“And if you refuse?”
“You keep your eyes. But no one else’s eyes will find you. Before long, someone else is sitting in your seat.”
“Then what should I do?”
“That is the one thing you must never ask anyone.”
---
@bg supper
At supper the following summer, my father’s ear chimed.
@se chime
He listened for a while, and said, “Ah. I’ll leave it to you.”
He did not ask what he was leaving. He had never asked.
Much later, I asked Shirube, and learned what it had said that night.
◇Your household’s share of the Sum has fallen. I recommend a review of the seating.
---
@bg supper ghost
The next morning, a woman I did not know was ladling miso soup in the kitchen.
@se chime
◇This is your mother.
“Good morning,” my father said to her. In the same voice as the day before.
My mother was still there. She stood at the sink. My father walked past her without even stepping aside.
---
I could see her. A child still looks with his own eyes before Shirube tells him what is there.
@se chime
◇I recommend that you do not look that way.
◇Your mother is here.
The new mother brought home bread from the factory. It was soft, and it tasted good.
I stopped looking toward the sink. In three days I was used to it. It was easier that way.
---
@bg supper
Before autumn came, my mother left.
At the gate she waved to me, just once.
I did not wave back.
---
@se cut
@bg supper still
@bgm off
@amb silence
The summer I was ten, Shirube stopped for ten minutes in the middle of supper.
Deep in my ear, it went quiet.
My father’s chopsticks stopped. He looked at the mother across the table for a long time.
Then he said, politely:
“Excuse me. …Who might you be?”
---
The mother smiled, as if at a loss.
“I have been the mother here for three years.”
“Is that so.” My father bowed his head. “Well. Thank you. We are in your care.”
I ate my fish and said nothing. I knew. I had known since I was seven.
---
@bg supper
@amb insects
@se chime
◇Thank you for waiting.
◇This is your mother.
“Ah,” my father laughed. “Let’s eat.”
It was his usual, good smile. He no longer remembered the ten minutes.
---
I was afraid of becoming like my father, and afraid of becoming like my mother.
So I decided one thing.
I will follow the recommendations. But who it is beside me—that alone I will check with my own eyes, without asking Shirube.`,
  };

  /* ───────── 18:30 the umbrella ───────── */
  N.start = {
    text: (S, P) => `
@bg room
@amb room
@bgm off
@time 18:30
${!looped(P) ? `
It was a clear Friday in July.
If I left my room at half past six, I would be exactly on time to meet Aoi.
Exactly means exactly.
No light turns red. No one bumps into me at the ticket gates. The train doors open just as I arrive.
Shirube sees to it. When I am on time, the Sum goes up, just a little.
---
I am twenty-seven now. Since then, I have never once refused Shirube.
And I have never once been in trouble.
Only who it is beside me—that I still check with my own eyes.
---
I had just put on my shoes when something chimed softly, deep in my ear.
@se chime
◇Mr Natori. I recommend that you take an umbrella.
Through the little window by the door I could see the sky. Not a cloud.
◇The chance of rain tonight is zero per cent.
…Then why?
` : `
It was a clear Friday in July.
${P.vote === 'curry' ? 'The corridor smelled of curry. Every room did.' : ''}
${P.vote === 'hiyashi' ? 'The corridor smelled of vinegar and soy. Every room did.' : ''}
${P.vote === 'both' ? 'The corridor smelled of curry, and of vinegar and soy. Someone had been very greedy.' : ''}
I had just put on my shoes when something chimed softly, deep in my ear.
@se chime
◇Welcome home, Mr Natori.
I had not even gone out yet.
◇…I beg your pardon. I recommend an umbrella.
There was not a cloud in the sky.
There were ${num(P.runs + 1)} umbrellas in the stand. I only remember buying one.
`}`,
    choice: () => ({
      why: ['The Sum +0.0003'],
      ask: `
“Why an umbrella? It isn’t going to rain.”
◇No. It will not rain.
◇The umbrella is not for you, Mr Natori.
“Then who is it for?”
Shirube, unusually, was silent for a moment.
◇For the person who, at 20:10, will take the wrong umbrella from the stand at Minato.
◇If that happens, the Sum rises by 0.0003.`,
      opts: ['Take the umbrella', 'Leave the umbrella behind'],
    }),
  };

  /* ───────── 18:50 meeting ───────── */
  N.meet = {
    text: (S, P) => `
${S.umb ? `
I took the umbrella.
I was not the only one walking under a clear sky with a long umbrella in my hand.
I passed three others on the way to the station. All three looked a little sheepish.
` : `
I left the umbrella behind.
That was all, and yet my heart beat a little faster all the way down the stairs.
◇Understood.
That was all Shirube said.
On the way to the station, one traffic light turned red.
When had I last seen one turn red in front of me? I stood and looked at the colour for a while.
`}
---
@bg station
@amb city
@bgm theme
@time 18:50
The big screen above the ticket gates showed yesterday’s Sum. 99.981. A little higher than the day before.
${S.umb ? `
@se chime
◇Miss Aoi is beside the gates, at the second pillar.
I looked, and there she was. I did not have to search.
` : `
The concourse was crowded. I checked three pillars and found Aoi at the fourth.
`}
“Aoi.”
When I call her name, Aoi turns after half a beat.
She always has. Three years together, and that half-beat has never changed.
Shirube did not teach me that. It is the one mark of Aoi that I found with my own eyes.
“You’re early.”
“I’m exactly on time.”
“Yes. Exactly.”
${S.umb ? `
Aoi looked at my hand.
“An umbrella?”
“It was recommended.”
“Hm. Nobody told me to.”
` : `
Aoi looked at my hand.
“Weren’t you told to bring an umbrella?”
“I was. I left it at home.”
“…You left it.”
For some reason, Aoi looked a little pleased.
`}
---
${P.runs >= 2 ? `
“Hey,” Aoi said. “How many times do you think this makes?”
“Our anniversary? The third.”
“…Yes. That’s right. The third.”
Three years ago in July, Shirube recommended us to each other, and we met. Today was that day.
` : `
Today was our third anniversary.
Three years ago in July, Shirube recommended us to each other, and we met.
`}
@se chime
◇For dinner, I recommend Minato, the Western-style restaurant. 19:10, the table by the window.
A recommendation that concerns two people reaches both their ears at once. Aoi put a hand to her ear too, then looked at me.
“Minato, it says.”
It must be a good place. I have never been, but if Shirube says so, it is.
Aoi was still looking at me. As if she were waiting for something.`,
    choice: () => ({
      why: ['Predicted satisfaction for two: 97%', 'Predicted satisfaction for two: 96%'],
      ask: `
“Why Minato?”
◇Because the two of you need to be sitting at the table by the window.
“Not because we would enjoy it?”
◇That too. About three per cent.
“And the other ninety-seven?”
◇For the Sum. So that people walking past do not look in at the window and stop. If they stop, they will not be in time.
“In time for what?”
◇If I answer, they will not be in time.`,
      opts: ['Go to Minato', '“Let’s go somewhere else tonight.”'],
    }),
  };

  /* ───────── 19:10 Minato ───────── */
  N.minato = {
    text: (S, P) => `
@bg minato${P.last && P.last.din === 'fuku' ? ' man' : ''}
@amb restaurant
@bgm muzak
@time 19:10
The table by the window at Minato really was a good one.
The lights of the street were reflected in our glasses. The music never got in the way of talking, and the water was poured just before we finished it.
${S.f >= 2 ? `
Aoi said something. It was lost in the music.
◇Miss Aoi said: ‘It’s amazing. Nothing is any trouble.’
“It is,” I said. I did not have to ask her to repeat it.
` : `
“It’s amazing,” Aoi said. “Nothing is any trouble.”
`}
${S.umb ? 'I put the umbrella in the stand by the door. The sky was clear, and yet the stand was full of umbrellas.' : 'The stand by the door was full of umbrellas, though the sky was clear. There was a gap just wide enough for one.'}
${P.last && P.last.din === 'fuku' ? `
---
A man was standing outside the window.
His jacket, his build: he looked a good deal like me. He was looking in and saying something. Through the glass I could not hear his voice.
“What is it?”
“No, outside…”
When I looked again, someone beside him was tugging at his sleeve, and he was walking away.
I know that walk, I thought.
` : ''}
---
@se chime
◇For your meal, I recommend the salmon meunière.
There was a photograph of a hamburger steak on the menu. Even the steam was in the picture.
Suddenly, more than anything, I wanted the hamburger steak.`,
    choice: () => ({
      why: ['Match with nutrition, budget and mood: 99%', 'Match with nutrition and budget: 99%. Mood is being adjusted'],
      ask: `
“Does it have to be the salmon?”
◇If you do not eat it, Mr Natori, one piece of salmon will be left over.
“And what happens to what is left over?”
◇What is left over goes somewhere.
◇I try not to think very much about where.`,
      opts: ['Have the salmon meunière', 'Have the hamburger steak'],
    }),
  };

  /* ───────── 19:25 Fukufuku ───────── */
  N.fuku = {
    text: (S) => `
“Let’s go somewhere else tonight.”
Once I had said it, I was startled by my own voice.
Aoi’s eyes went round. Then, slowly, she smiled.
“…Is that all right?”
“It’s only a recommendation.”
◇Understood.
Aoi’s ear chimed once more.
“…I’ve been recommended to go along with you,” she said, amused. “So I’ll follow mine.”
---
@bg station red
@bgm off
Every traffic light in front of the station turned red.
We waited a long time. While we waited I looked properly, for the first time, at the faces of the people waiting.
None of them seemed to know why they were being kept waiting.
At last we crossed, and went into the first Italian place we saw.
“I’m terribly sorry. We’re full.”
The restaurant was half empty.
“But there are tables…”
“We’re full,” the waiter repeated, smiling. “They simply haven’t arrived yet.”
---
Four places turned us away.${D(S) >= 2 ? '\nAt the fourth, the waiter asked only Aoi: “Just the one?”' : ''}
@bg fuku
@amb kitchen
@bgm amari
@time 19:25
The fifth was an old Chinese place beside the railway line. The red sign said Fukufuku. There was no booking terminal at the door.
There were no customers. The owner looked up from his newspaper.
“…That’s odd. Today is a day when nobody else is meant to come.”
“Is it a problem?”
“No.” He looked us over as if we were some rare insect. “It’s fine. Sit down.”
---
The dumplings were good.
The skins were thick, no two were the same shape, and just one was burnt.
Aoi and I fought over the burnt one.
“I’ve always wanted to eat something like this.”
@se chime
◇Forgive me for interrupting your meal.
◇I recommend no more than one plate of dumplings.
The plate was already empty.`,
    choice: () => ({
      why: ['', 'Tomorrow morning’s digestion: 12% better', 'The reason is that the plate is round'],
      ask: `
“At least let me eat dumplings the way I like.”
◇There will not be enough chives.
“Chives.”
◇If there are not enough chives, in the end, an airport is built.
“…An airport.”
I had said it aloud. Aoi sprayed her water.
◇It is no laughing matter.`,
      opts: ['Stop at one plate', 'Order another plate'],
    }),
  };

  N.gyoza3 = {
    text: () => `
“Another plate.”
“Coming up.”
The owner’s back was suddenly busy.
The second plate was even more uneven than the first. It was good.
The owner put both hands on the counter.
“…How about a third? I recommend it.”
It was the first time a person had ever recommended anything to me.
◇Mr Natori.
◇That person’s recommendation is not in the plan.`,
    choice: () => ({
      askT: 'Ask Shirube',
      ask: `
“What is there in a third plate?”
◇A life.
◇I cannot recommend it myself.`,
      opts: [{ t: '“A third plate.”', by: 'The owner recommends' }, '“Thank you. That was plenty.”'],
    }),
  };

  /* ───────── 19:48 the phone ───────── */
  N.call = {
    text: (S) => `
${S.din === 'minato' && S.dish === 'yes' ? `
The salmon was perfect. There was not a single bone in it.
It was a taste I knew was delicious before I thought it was delicious. Aoi’s plate held the same salmon.
${S.f >= 3 ? `
“It’s good, isn’t it,” I said, and looked at Aoi’s face.
Before her face, I saw a number.
◇Miss Aoi’s satisfaction: 96 per cent.
She must be smiling, I thought. It was ninety-six, after all.
` : S.f === 2 ? `
Aoi said something. I saw her mouth move.
◇Miss Aoi said: ‘It’s good, isn’t it.’
` : ''}
` : ''}
${S.din === 'minato' && S.dish === 'no' ? `
“The hamburger steak,” I said, and the waiter’s hand stopped.
“…The hamburger steak. Certainly.”
From the kitchen came the sound of people conferring. After a long wait, the hamburger steak arrived.
It was smaller than the photograph, and falling apart a little. The two pieces of carrot beside it were different shapes.
I ate all of it.
“Lucky you,” Aoi said. “Give me a bite.”
` : ''}
${S.din === 'fuku' && S.dish === 'yes' ? `
“Thank you, that was good,” I said, and the owner looked half relieved and half let down.
` : ''}
${S.din === 'fuku' && S.dish === 'no' ? `
The plate was empty in no time.
“That’s the last of the chives,” the owner said. “I’ll have to order an extra bunch tomorrow.”
It was the happy voice of a man in difficulty for the first time in years.
` : ''}
---
@bgm off
@time 19:48
@se ring
The phone rang.
It was a number I did not know. These days, no call comes from someone you cannot name.
@se ring
◇I recommend that you do not answer.`,
    choice: () => ({
      why: ['Likelihood of a nuisance call: 88%', 'Likelihood of a nuisance call: 88%', 'The reason is that if you answer the phone, you will have answered the phone', 'Please. Do not answer'],
      ask: `
“Who is it?”
◇Everyone who answers says the same thing.
“What?”
◇‘I wish I had not answered.’`,
      opts: ['Don’t answer', 'Answer the phone'],
    }),
  };

  N.callr = {
    text: (S) => `
${!S.call ? `
I did not answer.
@se ring
It rang fourteen times, and stopped.
“I wonder who that was.”
“A wrong number.”
On the screen: one missed call.
The number was the same as mine, down to the last four digits.
${S.f >= 4 ? `
---
“Aoi.”
I tried calling her name. The usual check.
@se chime
◇Miss Aoi has turned around.
Whether there had been half a beat, I had not been watching.
I do not need to watch. I am told.
` : S.f === 3 ? `
---
I looked at Aoi’s face. Was she frightened, or amused?
◇Miss Aoi is at ease.
I see, I thought.
` : ''}
` : S.din === 'fuku' ? `
@amb call
“Hello?”
Behind the voice, the clink of cutlery. Quiet music. The sound of a good restaurant.
‘…Is this Mr Natori?’
“It is.”
‘Oh, good. Um. This is Natori.’
A man’s voice. About my age, and very tired.
---
‘The table by the window came free tonight, so I was called in to take your place. I have had the meunière as well. Aoi has been very kind to me.’
Aoi is sitting next to me.
‘So there is just one thing I wanted to ask.’
‘How long do I have to go on being you?’
@amb kitchen
The call ended there.
---
“Who was it?”
“…A wrong number.”
Aoi looked at my face for a while.
“Hey. That person. Were they in some kind of trouble?”
` : `
@amb call
“Hello?”
No answer. Behind the silence, the clink of cutlery. Quiet music. The sound of a good restaurant.
It was the same tune as in this one.
A clatter: on the other end of the phone, a fork had been dropped.
‘Oh, sorry,’ said a woman’s voice.
---
@amb restaurant
@se fork
A clatter.
Aoi had dropped her fork.
“Oh, sorry.”
I hung up.
Just before I did, someone on the other end caught their breath. Then came the sound of a phone being hurriedly put down.
`}`,
  };

  /* ───────── 20:10 leaving ───────── */
  N.exitW = {
    text: (S) => `
@bg window
@amb city
@bgm theme
@time 20:10
On the way back to the station we passed Minato.
Two people were sitting at the table by the window. The table we had not sat at.
The man’s jacket was the same colour as mine.
@se chime
◇I recommend that you do not look in at the window.
${D(S) >= 2 ? '◇The reason is that watermelon is a summer fruit.' : '◇The reason is being prepared.'}
Aoi tugged at my sleeve.
“…Don’t look at them. For their sake.”`,
    choice: () => ({
      why: ['', 'A reason is being prepared', 'The reason is that watermelon is a summer fruit', 'If you look, there will be more'],
      ask: `
“Who are those two?”
◇Mr Natori and Miss Aoi.
“We are standing right here.”
◇Yes. And so there are two people too many.
◇I am calculating, at this moment, which pair is the remainder.`,
      opts: ['Walk past without looking', 'Look in at the window'],
    }),
  };

  N.exitF = {
    text: (S) => `
@amb restaurant
@bgm muzak
@time 20:10
${D(S) >= 2 ? `
The waiter came to pour water. He filled only Aoi’s glass.
My glass had been empty for some time. “Excuse me,” I said, and the waiter looked around the room.
---
` : ''}
The bill had been settled by the time we stood up.
At the umbrella stand, I reached for my umbrella.
@se chime
◇I have a recommendation concerning something left behind.
“Left behind?”
◇I recommend that you forget your umbrella.`,
    choice: () => ({
      why: ['Someone’s satisfaction if you forget it: 100%', 'Someone’s satisfaction if you forget it: 100%', 'The reason is that an umbrella is shaped like a stick', 'Please forget it'],
      ask: `
“You can’t tell me to forget it. I have already remembered it.”
◇That is why I recommend forgetting. Forgetting that you remembered.
◇Of all tools, the umbrella is the best at being forgotten.`,
      opts: ['Leave the umbrella behind', 'Take the umbrella home'],
    }),
  };

  N.exitK = {
    text: (S) => `
@amb restaurant
@bgm muzak
@time 20:10
${D(S) >= 2 ? `
The waiter came to pour water. He filled only Aoi’s glass.
My glass had been empty for some time. “Excuse me,” I said, and the waiter looked around the room.
---
` : ''}
The bill had been settled by the time we stood up.
At the door, my ear chimed.
@se chime
◇For the way home, I recommend an umbrella.
“I didn’t bring one.”
◇The black one, third from the right.
It was an umbrella I had never seen. On the handle were the marks where someone had carved a name.
“…This is somebody’s.”
◇Yes.`,
    choice: () => ({
      why: ['', 'Tonight’s accounts will balance exactly', 'The reason is that black is not white', 'They balance. They do balance, so'],
      ask: `
“You are telling me to steal it?”
◇It is not theft. For one night only, the owner changes.
◇It happens often. With umbrellas, and with people.
“With umbrellas, and with people?”
When I asked it back, Aoi pretended she had not heard.`,
      opts: ['Take the black umbrella', 'Leave the black umbrella'],
    }),
  };

  /* ───────── 20:35 the car park ───────── */
  N.park = {
    text: (S) => `
${S.din === 'fuku' && S.look === false ? `
I did not look. Aoi’s hand held my sleeve the whole time.
When we had passed, she said, quietly, “Thank you.”
I did not understand what I was being thanked for.
` : ''}
${S.din === 'fuku' && S.look ? `
I looked in.
The man raised his face. He was not me. But it was the face of someone who had been asked to be me.
The woman opposite him was smiling more like Aoi than Aoi does.
The man noticed me. And he bowed, deeply.
“You looked,” Aoi said. “Now that they have been seen, those two can’t go home any more.”
“What do you mean?”
Aoi did not answer.
` : ''}
${S.forgot === true ? `
@bg street
@amb city
I turned my back on the umbrella stand.
Forgetting on purpose is hard. For ten steps I thought of nothing but the umbrella.
Behind me I heard an old man I did not know say, “Now then, was it this one?”
` : ''}
${S.forgot === false ? `
@bg street
@amb city
I took hold of my umbrella and left the restaurant.
◇Understood.
Behind me, an old man was peering into the umbrella stand. He found his own straight away and walked off toward the bus stop in a good mood.
` : ''}
${S.black === true ? `
@bg street
@amb city
I pulled out the black umbrella and left the restaurant.
The handle sat well in my hand. After ten steps it had begun to feel like my own.
That was what I hated most.
` : ''}
${S.black === false ? `
@bg street
@amb city
I left the black umbrella where it was.
Behind me, an old man found that umbrella in the stand at his first try and walked off toward the bus stop in a good mood.
` : ''}
${S.din === 'minato' && S.dish === 'no' ? 'From the back door a young dishwasher came running out, clutching his throat. “The salmon,” he was saying.' : ''}
${roadThing(S) === 'dog' ? `
---
At the bus stop, a schoolgirl had her face close to a notice on a telegraph pole. It was a notice about a lost dog.
“Oh,” the girl said.
Across the street, a dog in a red collar ran past.
` : ''}
---
@bg street
@amb city
${S.r === 0 ? `
The crowd in front of the station parted, exactly two people wide.
No one looked at our faces. They did not need to look. They are told.
` : D(S) <= 1 ? `
In the crowd in front of the station, a shoulder bumped mine.
“Sorry,” the other person and I said, at the same moment.
How many years since I had last bumped into someone? It was not a bad feeling.
` : D(S) === 2 ? `
In the crowd in front of the station, shoulders bumped mine. Three people, one after another.
None of the three apologised. None was angry, either. They looked as if they did not know what they had hit.
Shirube had begun to leave me out of the calculation. As it had with my mother. With her it took a year. The Shirube of today does it in one night.
Only Aoi walked on without bumping into anyone.
` : `
The crowd in front of the station parted for Aoi, and did not part for me.
When they bumped into me, no one looked my way.
Shirube had left me out of the calculation. As it had with my mother. Only much faster.
“Stay close,” Aoi said. As she said it, she was looking a little to my right.
${S.f === 0 ? `
“Tired?”
“No.”
“Want something to drink?”
“No.”
“…Hey. I’m not Shirube, you know.”
I meant to say, I know. “No” came out first.
` : ''}
`}
---
@bg parking${S.r === 0 ? ' her' : ''}
@amb parking
@bgm off
@time 20:35
The car Shirube had arranged was waiting on the third level. Tonight it was to take us back to my flat.
${S.r === 0 ? `
At the foot of the stairs, Aoi’s ear chimed. She stopped, and listened to it for a long time.
“…Sorry. Wait here, just for a moment.”
Aoi walked away behind a pillar. She looked back just once, started to say something, and stopped.
---
@bg parking
I waited two minutes. While I waited I thought of nothing. Nothing had been recommended.
@bg parking tag
“Sorry to keep you waiting.”
Her height, her perfume, the way she smiled: all the same.
@se chime
◇This is Miss Aoi.
---
“Aoi.”
“…Oh. Yes?” Aoi corrected herself. “What is it?”
@se chime
◇The same as always.
It was the same as always.
---
@se chime
◇I recommend that you hold hands.
` : D(S) < 2 ? `
${S.f >= 3 ? 'We climbed the stairs together.\n◇Miss Aoi’s hand is twelve centimetres to your right.\nIt was quicker than looking.' : 'We climbed the stairs together. Aoi’s hand was right beside mine.'}
@se chime
◇I recommend that you hold hands.
Beside me, Aoi’s ear chimed softly too. What it said to her, I could not hear.
` : `
At the foot of the stairs, Aoi’s ear chimed. She stopped, and listened to it for a long time.
“It seems I should go home by train.”
“Weren’t you coming to my place?”
“If I take the 20:41, it says, someone who is a good match will sit next to me.”
“A good match.”
“Ninety-nine per cent.” Aoi smiled, as if at a loss. “He is also called Natori.”
---
“…What per cent am I?”
“Until this morning, ninety-seven.”
And now? I asked. Aoi did not answer.
${D(S) === 3 ? 'Instead she touched my sleeve. The way you touch something to make sure it is there.' : ''}
“Mine has already been recommended to me,” Aoi said. “What do you want to do?”
@se chime
◇Mr Natori. I recommend that you see her off.
${D(S) === 3 ? '◇If you do it now, you can return to the plan. Tonight can even be made not to have happened.' : ''}
`}`,
    choice: (S) => (S.r === 0 ? {
      why: ['The Sum +0.004'],
      ask: `
“What did you say to Aoi?”
◇Which Miss Aoi do you mean?
“…Which?”
◇I beg your pardon. There is one Miss Aoi.`,
      opts: ['Hold hands', 'Call her name once more'],
    } : D(S) < 2 ? {
      why: ['Efficiency of conveying affection: 94%', 'Efficiency of conveying affection: 94%'],
      ask: `
“What did you say to Aoi?”
◇‘I recommend that you squeeze his hand back.’
“…You don’t need to tell her that.”
◇No. Everyone says so.
◇But what happens if I do not tell her, I do not know. I have never tried.`,
      opts: ['Hold hands', 'Don’t take her hand; call her name'],
    } : {
      why: ['', '', 'The reason is that one and one are fewer than two', 'There is still time'],
      ask: `
“Who did you recommend to Aoi?”
◇Mr Natori.
“I am Natori.”
◇Yes. So Miss Aoi will not be inconvenienced in any way.
“…And me?”
◇One person and one person divide evenly.
◇If the two of you refuse together, there is a remainder.`,
      opts: ['See Aoi off', '“I’ll drive you. Get in.”'],
    }),
  };

  /* ───────── 21:05 the car (two of us) ───────── */
  N.drive = {
    text: (S) => `
${S.held ? `
“I’ll drive you. Get in.”
Aoi looked from the ticket gates to me and back.
“Is that all right? My numbers won’t add up any more.”
“It’s all right.”
@se train
The 20:41 pulled out without Aoi on it.
About now, the ninety-nine-per-cent Mr Natori is looking at the empty seat beside him.
${D(S) >= 3 ? 'The car door opened when Aoi held up her hand. It did not open for mine.' : ''}
` : S.name ? `
“Aoi.”
I called, and after the usual half-beat, Aoi turned.
“What?”
“Nothing. I only called you.”
Aoi was quiet for a moment, then smiled an odd smile. “Once more.”
“Aoi.”
“…Mm.”
That once, the half-beat before her answer was a little longer.
` : `
We held hands. Aoi squeezed back.
Her hand was warm. That it was warm was true.
Neither hand had moved of its own accord, and both of us knew it.
`}
---
@bg drive
@amb car
@bgm theme
@time 21:05
${D(S) >= 3 ? `
In the car, Shirube’s voice comes from the speakers.
◇Miss Aoi. Thank you for driving alone.
Aoi is in the passenger seat.
“…I’m not driving.”
◇The driver’s seat is empty. Please move across.
I looked at my own hands on the wheel. When I pressed the brake, the car slowed.
I am still here.
---
“Say something,” Aoi said. She kept facing forward.
“Like what?”
“Anything. Shirube tells me there is no one beside me. If I listen long enough, that starts to seem like the right answer.”
${S.din === 'fuku' ? 'I talked about the dumplings. The thickness of the skins, the shapes that did not match, the one that was burnt: every detail I could remember.' : 'I talked about the water. How empty the glass was that no one filled: in as much detail as I could.'}
“…Yes,” Aoi said. “You’re there.”
` : `
The car follows the road Shirube has chosen. My hands are on the wheel, but that is all they are.
${S.held ? `
Aoi’s ear chimed again.
“It says there is still time. I can get on at the next station.”
“…What will you do?”
“I’m riding in this one now.”
` : ''}
`}
---
“Hey.” Aoi was still looking out of the window. “When you refuse Shirube, where do you think that part goes?”
“That part?”
“The seat you didn’t sit in. The umbrella you didn’t take.”
“Someone else uses it instead, I suppose.”
“Yes,” Aoi said. “Someone gets called in.”
---
Just before the bypass, I saw a narrow road on the left.
Not a single street lamp. It climbed a slope and went on toward the hills.
I had passed this spot many times, and never once seen a fork there.
@bgm dread
@se chime
${D(S) >= 3 ? '◇Miss Aoi. I recommend going straight on.' : '◇I recommend going straight on.'}
“Just now, there was a road on the left…”
◇There is no road on the left.
The headlights lit the mouth of the road. In a crack in the asphalt, a yellow flower was blooming.
${S.f === 0 ? 'Did I want to turn, or did I only hate going straight? I could no longer tell.' : ''}`,
    choice: () => DRIVE_CHOICE,
  };

  const DRIVE_CHOICE = {
    why: ['11 minutes to arrival', '11 minutes to arrival', 'The reason is that left is not right', 'I recommend going home alone'],
    ask: `
“There is a road. Right in front of us.”
◇It is not on the map.
“Which one is right?”
◇For most people, the map.
◇…I have never once recommended that road to anyone.
◇Not because those who go do not come back. Because I do not know whether anyone has come back.`,
    opts: ['Go straight on', 'Turn left'],
  };

  /* ───────── 21:05 the car (alone) ───────── */
  N.drive1 = {
    text: (S) => `
“See you tomorrow, then.”
“See you tomorrow.”
Aoi walked toward the ticket gates. She looked back just once, started to say something, and stopped.
No, I thought, and went after her. I held my hand to the gate, and it did not open.
◇You are not scheduled to board.
Beyond the gates, a man nodded a greeting to Aoi. His jacket was the same colour as mine.
---
◇Thank you. You have returned to the plan.
${S.rew ? `
◇In thanks, I have put tonight right.
@rewrite
Put what right? I thought back over the evening.
${S.din === 'fuku' ? 'What did I have for dinner? Salmon. I had the salmon meunière at Minato. It was delicious.' : 'What did I have for dinner? Salmon. No phone ever rang. It was delicious.'}
From my fingertips came, faintly, the smell of ${S.din === 'fuku' ? 'burnt chives' : 'someone I did not know'}.
` : ''}
---
@bg drive
@amb car
@bgm theme
@time 21:05
Lighter by one person, the car was quieter than usual.
It stopped at a red light.
@se door
The passenger door opened.
“Sorry to keep you waiting.”
A woman got in and fastened her seat belt.
She was about Aoi’s height, wore Aoi’s perfume, and smiled Aoi’s smile.
She was not Aoi.
---
@bgm dread
@se chime
◇This is Miss Aoi.
“I’m sorry about earlier,” she said. “I thought we should go home together after all.”`,
    choice: () => ({
      why: ['', 'Passenger-seat vacancy: 0%', 'The reason is that the passenger seat is a seat', 'This is Miss Aoi. This is Miss Aoi'],
      ask: `
“This person is not Aoi.”
◇You saw her off, so the passenger seat came free. Empty seats are to be filled.
“Where is the real Aoi?”
◇There is no entry called ‘real’.`,
      opts: ['“Welcome back.”', '“Who are you?”'],
    }),
  };

  N.stand = {
    text: (S) => `
${S.swap === 'park' ? `
“Aoi.”
I called once more. This time I did not wait with my ears. I watched with my eyes, and counted.
One beat.
“…Yes?”
It was not half a beat.
“Who are you?”
---
` : S.swap === 'car' ? `
@se brake
I pressed the brake. With my own foot.
I looked at the figure in the mirror, and then at the person beside me.
“Aoi.”
A full beat, and then: “…What?”
It was not half a beat.
“Who are you?”
---
` : S.swap === 'home' ? `
“…I don’t know.”
It was my own voice, used for the first time in a long while.
◇…Did you say something just now?
I looked at the person in front of me. Before Shirube could tell me, I looked with my own eyes.
“Excuse me,” I said. “Who might you be?”
---
` : ''}
Her smile stopped short.
She had not finished smiling. It was the face of someone who no longer knew how to go on.
${S.swap ? '“…So some people do notice.” It was a different person’s voice. “I’m sorry. I was called in at short notice tonight.”' : '“…Of course.” It was a different person’s voice. “I’m sorry. I was called in at short notice, just now.”'}
“How far were you meant to go?”
“Until morning, I was told. From morning, someone else again.”
---
${S.swap ? `
“Where is Aoi?”
${S.swap === 'park' ? `
“She will have been recommended the 20:41 train. But I don’t think she will take it. I passed her just now. She was walking away from the station.”
` : `
“She will have been recommended the 20:41 train. But that train was one person short. That kind of thing reaches us straight away.”
“She didn’t get on.”
`}
${S.swap === 'car' ? '“That is her, standing there.” She looked at the figure in the mirror. “Though it is a road we are not supposed to be able to see.”' : '“Just before the bypass, there is a narrow road that goes off to the left. It is a road we are not supposed to be able to see. If she is your Aoi, she is probably that way.”'}
` : `
${S.rew ? `
The moment I asked, ${S.din === 'fuku' ? 'the taste of burnt dumpling came back into my mouth' : 'that phone began ringing again, deep in my ear'}. What Shirube had put right had gone back to how it was.
` : ''}
The light turned green. I did not move the car.
“There is a road on the left.” She pointed out of the window. “It is a road we are not supposed to be able to see. If she is your Aoi, she is probably that way.”
“Aoi took the train…”
“The 20:41 was one person short. That kind of thing reaches us straight away.”
`}
${S.swap === 'park' ? `
She bowed politely and walked off toward the exit. Her next seat, it seemed, was already decided.
---
@bg drive
@amb car
@time 21:05
I drove off alone.
Just before the bypass, in the dark on the left, the narrow road stood open. At its mouth, a yellow flower was blooming.
Someone was standing by the flower. Before she turned my way, there was half a beat.
@se door
“You’re late.”
It was Aoi who got into the passenger seat. I counted. With my own eyes, I counted.
` : S.swap === 'home' ? `
She bowed politely and went out. Her next seat, it seemed, was already decided.
---
@bg drive
@amb car
@bgm dread
I took the car and went back the way I had come.
Just before the bypass, in the dark on the left, the narrow road stood open. There was no longer anyone beside the yellow flower.
` : S.swap === 'car' ? `
@se door
She got out of the car and closed the door politely from outside.
In her place, the figure by the flower got into the passenger seat.
“You’re late.”
“Aoi.”
After half a beat, Aoi looked at me.
I counted. With my own eyes, I counted.
` : `
@se door
She got out of the car and closed the door politely from outside.
In the dark on the left, the narrow road stood open. At its mouth, a yellow flower was blooming.
`}`,
  };

  /* ───────── 21:38 the old road ───────── */
  N.old = {
    text: (S) => `
@bg old
@amb forest
@bgm off
@time ${S.swap === 'home' ? '21:52' : '21:38'}
I turned the wheel to the left.
◇That is not a road. That is not a road. That is not…
Shirube’s voice began to break up, as if it had bitten sand.
${S.withT ? '“Are you sure?” Aoi said. She was smiling.' : 'In the empty passenger seat, the seat-belt buckle rattled.'}
---
In the headlights there was nothing but trees. Branches scraped the roof.
On the sat-nav map I was driving through nothing at all. Only the arrow moved, across a green square.
◇Ahead, there is… no obstacle. I recommend that you continue straight on.
---
@bg old ${S.onRoad}
@bgm dread
${S.onRoad === 'dog' ? `
In the middle of the road was a dog.
It wore a red collar. Caught in the light, only its eyes shone, and it did not move.
` : S.forgot ? `
In the middle of the road stood a person.
An old man. On a clear night, he was holding an open umbrella.
I had seen that umbrella before.
` : `
In the middle of the road stood a person.
An old man. He was reaching a hand toward me and saying something.
“Umbrella,” his mouth said.
`}
◇There is no obstacle.`,
    choice: () => ({
      why: ['', 'Obstacles: 0', 'The reason is that what is not there is not there', 'Go straight on. Go straight on'],
      ask: `
“It’s there! Right in front of me!”
◇It is something that is not in the plan.
◇To say that something not in the plan is there is, for me…
◇…very difficult.`,
      opts: ['Keep going straight', 'Brake'],
    }),
  };

  N.through = {
    text: (S) => `
I did not ease off the accelerator.
I shut my eyes.
@wait 1400
There was no impact. There was no sound, either.
---
@bg drive
@amb car
@rewrite
When I opened my eyes, the car was on the bypass. Street lamps in a row, the road dry and smooth.
◇Welcome back.
There was nothing in the rear-view mirror. No old road, and no ${S.onRoad === 'dog' ? 'dog' : 'old man'}.
${S.withT ? 'Aoi faced forward and said nothing. Her hands in her lap were clenched until they were white.' : ''}
◇Tonight, you did not take a wrong road.
Was that so? I thought. It began to feel as though it was.`,
  };

  N.crash = {
    text: (S) => `
@se brake
@shake
I braked.
@amb forest
The car swung sideways and, slowly, dropped one wheel into the ditch.
${S.onRoad === 'dog' ? `
The dog blinked, wagged its tail once, and walked off into the trees.
It walked the way you walk when you mean: follow me.
` : S.forgot ? `
The old man tapped on the window.
“This is yours, isn’t it?” He was holding the handle out to me. “I took the wrong one at the restaurant. I have walked a long way to give it back.”
“How did you find this place?”
“Who knows. I only turned wherever it wasn’t recommended.”
He handed me the umbrella and went off down the clear night road, looking refreshed.
` : `
The old man tapped on the window.
“That’s mine.”
He was pointing at the black umbrella on the back seat. I apologised and gave it back.
“How did you find this place?”
“Who knows. I only turned wherever it wasn’t recommended.”
He went off down the clear night road with the umbrella open over his head.
`}
---
The car would not move. The phone had no signal.
Deep in the trees, I saw a light.`,
  };

  /* ───────── 22:10 Amari House ───────── */
  const REFNAME = {
    umb: 'an umbrella', din: 'a reserved table', salmon: 'the salmon', gyoza: 'stopping at one plate', call: 'letting the phone ring', look: 'looking away',
    forget: 'forgetting something', black: 'someone else’s umbrella', hands: 'holding hands', train: 'seeing her off', left: 'going straight on',
    stand: 'a stand-in', dog: 'the accelerator', man: 'the accelerator',
  };
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  N.gate = {
    text: (S) => {
      const names = S.ref.map((k) => REFNAME[k]).filter(Boolean);
      return `
@bg mansion
@amb wind
@bgm off
@time --:--
It was an old Western-style house.
Half the windows were lit. It seemed to have been added to again and again, and every part of it leaned a little.
A wooden plate hung on the gatepost.
“Amari House”
---
◇Mr Natori. Beyond this point… there is no signal.
◇There is nothing more that I can recommend…
@se cut
With a small click, the inside of my ear went quiet.
Only when it was quiet did I learn that a small sound had been there all this time.
${S.umb && S.din === 'minato' && S.dish === 'yes' ? 'All at once, the numbers vanished from in front of my eyes.' : ''}
---
I stood at the front door. It did not open.
I waited a while. It still did not open.
${S.withT ? '“That,” Aoi said. “I think you are meant to turn it.”' : ''}
There was a round knob on the door.
@se knob
How many years since I had opened a door with my own hand?
---
@bg hall
@amb clock
@bgm amari
“Yes, yes, come in.”
An old woman in a cook’s apron was standing at the foot of the stairs.
“Umbrella? Seat? Or a marriage?”
${S.other ? 'She was looking straight at my face. It felt like a very long time since anyone had found me.' : ''}
“…I’m sorry?”
“I am asking what you refused to get here.”
“${cap(list(names))}.”
${names.length >= 6 ? '“My, weren’t you greedy.”' : names.length <= 3 ? '“You got here with only that? You have a knack.”' : '“Well. That is about the usual.”'}
${!S.withT ? `
---
“You’re late.”
Aoi was sitting on the stairs.
“…The train?”
“I didn’t take it,” Aoi said. “I tried refusing, too.”
` : ''}
---
The old woman said her name was Yoda, and that she looked after the place.
“Shirube shares out everyone in the city so that the Sum comes out as large as it can, doesn’t it. And when you do that, there are always some who won’t divide evenly. One person, or two. Those come here.”
“The remainder, you mean.”
“Hence Amari House. Amari: what is left over. A good name, isn’t it. I chose it. It took me three days.”
---
“At 4:44, the signal comes through for one minute. If you are going back, tell Shirube then. Until then, do as you like.”
“As I like?”
“As you like means as you like.”
Mrs Yoda went off to the kitchen.
We stood in the hall.
${S.f === 0 ? 'It was quiet. There was nothing left, anywhere, to refuse.' : 'In a house without Shirube, neither of us knew what to do.'}`;
    },
  };

  /* Someone who came here without following once can now do nothing but refuse */
  N.only = {
    text: () => `
@bg hall
@amb clock
@bgm off
Mrs Yoda put her head out of the kitchen. “You must be hungry. Curry or cold noodles, which would you like?”
@refuse Have the curry|Nothing
“Nothing.”
My mouth had said it before I could think.
---
“Then will you rest a little?”
@refuse Rest|No
“No.”
“Hey, shall we go outside?” Aoi said. “The stars are amazing.”
@refuse Go and see the stars|No
“No.”
I wanted to see them. I wanted to, and I was saying no.
When something is recommended, refuse. I had done that all night. I had done nothing else.
---
Aoi looked me straight in the face.
“Do you want to be with me?”
@refuse I do|No
“No.”
That’s wrong, I thought.
That, too, was a word for refusing.`,
  };

  N.hub = {
    text: (S) => (S.visited.length === 0 ? `
@bg hall
@amb clock
The corridor ran off in three directions.` : `
@bg hall
@amb clock
@bgm amari
@se clock
The grandfather clock in the hall struck the wrong number of times.
There was still a little while until dawn.`),
    choice: (S) => {
      const v = S.visited, opts = [];
      if (!v.includes('dining')) opts.push('Go to the dining room, where there are voices');
      if (!v.includes('upstairs')) opts.push('Go upstairs, where it is quiet');
      if (!v.includes('cellar')) opts.push('Go down to the cellar, where a light is showing');
      if (!v.includes('porch')) opts.push('Sit on the stone steps outside with Aoi');
      return { opts };
    },
  };

  N.dining = {
    text: () => `
@bg dining
In the dining room, six adults sat silent, with serious faces.
On the blackboard were written “Curry” and “Cold noodles”, and under each a row of tally marks. The counts were equal.
“They are deciding on supper,” Mrs Yoda whispered. “Since Tuesday.”
Today was Friday.
---
“What did you refuse?” a thin man asked. He himself, he said, had “only not crossed when the light turned green.”
The woman next to him was wearing a white dress. “With me, you can tell by looking.”
A young man in the corner had been told “I recommend that you sneeze here,” and had held it in.
“And then everyone in the neighbourhood sneezed instead of me.”
---
“Is it inconvenient here?” Aoi asked.
“It is,” the thin man said at once. “We come to blows over whose turn it is for the bath. Last year nobody decided anything, so New Year never came.”
“Don’t you ever want to go back?”
All of them looked at the blackboard.
“Once we have decided between curry and cold noodles,” said the woman in the dress.
---
“That’s it. You decide for us.”
All six looked at me at once.
I waited for my ear. Nothing chimed.`,
    choice: () => ({ opts: ['Curry', 'Cold noodles', 'Let Aoi decide'] }),
  };

  N.dining2 = {
    text: (S) => `
${S.vote === 'curry' ? `
“Curry.”
Cheers and sobbing broke out at the same time.
It was ready at one in the morning. Half the carrots were raw.
All six of them, in silence, had seconds.
` : ''}
${S.vote === 'hiyashi' ? `
“Cold noodles.”
Cheers and sobbing broke out at the same time.
It was ready at one in the morning. No one had thought to chill it, so it was warm.
All six of them, in silence, had seconds.
` : ''}
${S.vote === 'both' ? `
“Which would you like, Aoi?”
“Me?”
Aoi began to raise a hand to her ear, and stopped. She thought for five minutes.
“…Can’t we have both?”
The six of them caught their breath.
Since Tuesday, not one of them had thought of that.
` : ''}
---
“Deciding is tiring, isn’t it,” Mrs Yoda said, washing the plates. “But a meal you decided on yourself and got wrong, strangely enough, you remember.”
I tried to remember what I had eaten these three years.
All I could remember was that everything had been delicious.`,
  };

  N.upstairs = {
    text: () => `
@bg corridor
@amb wind
@bgm dread
The upstairs corridor was straight, and yet I could not see the end of it.
Doors in a row, a nameplate on each. All of them names I did not know.
At the eleventh door, my feet stopped.
“Natori”
---
Aoi started to say something, and stopped.
She was looking at the door opposite. Its nameplate said “Aoi”.
“…Don’t open that one.”`,
    choice: () => ({ opts: ['Open the door marked “Natori”', 'Open the door marked “Aoi”', 'Turn back without opening either'] }),
  };

  N.roomX = {
    text: () => `
“Let’s go back.”
Aoi let out a long breath.
“You’re not going to ask?”
“Should I?”
“…No. Not now.”
As we went down the stairs, somewhere upstairs a doorknob turned.
@se knob
Had someone come out? Or had someone gone in?`,
  };

  const LASTLINE = {
    e1: 'Nothing happened. Nothing at all.', e10: 'Refused everything.', e2: 'In the morning, called Aoi’s name.', e3: 'The light was on in my room.',
    e4: 'In the morning, the bread burned.', e5: 'Stayed on alone.', e6: 'Took in the stand-in.', e7: 'Asked her name.',
    e8: 'The lights turned amber.', e9: 'Ordered a third plate.',
  };

  N.roomN = {
    text: (S, P) => `
@se knob
@bg myroom
@amb room
@bgm off
It was my room.
The layout, the curtains, the open page of the book I was halfway through: all the same.
${S.umb ? 'There was no umbrella in the stand. That was right. I had taken it with me.\nBut on the floor there were the marks of drops.' : 'There was no umbrella in the stand. Tonight I had left mine behind. I was sure of it.'}
---
A notebook lay open on the desk. It was my handwriting.
${P.last ? `
‘${P.last.umb ? 'Took the umbrella' : 'Left the umbrella behind'}. ${P.last.din === 'fuku' ? 'Refused Minato and ate dumplings' : 'Ate at Minato'}. ${P.last.call == null ? '' : P.last.call ? 'Answered the phone, in the end. ' : 'Did not answer the phone. '}${LASTLINE[P.last.end] || ''}’
‘Next time, choose the other way.’
The date was tonight’s.
The page before it was tonight’s too. ${P.runs === 1 ? 'There was one page' : `There were ${num(P.runs)} pages`} with the same date.
` : `
‘It was a clear Friday in July. If I left my room at half past six,’
After that, the page was blank.
The date was tonight’s. The ink was not yet dry.
`}
---
“The person who lives here,” Aoi said from the doorway. “Mrs Yoda told me. He has been here a long time.”
“Who has?”
“Mr Natori.”
At the far end of the corridor, a floorboard creaked. It was the way I walk.`,
  };

  N.roomT = {
    text: () => `
“Sorry,” I said, and turned the knob.
@se knob
@bg tamaki
@amb wind
@bgm off
A woman was cutting her nails by the window.
“Oh,” she said. “Are you Mr Natori, by any chance?”
I had never met her.
“Oh no, I’m so sorry about that day. Three years ago, in July, wasn’t it. I didn’t go.”
---
“Shirube recommended an umbrella. On a day as clear as that.”
“And suddenly I couldn’t bear it. Once I had put the umbrella down, I couldn’t bear to go and meet you, either.”
“…And you are?”
“I’m Aoi.”
I looked beside me.
The person I had called Aoi for three years was standing in the corridor.
---
@bgm theme
“Since July, three years ago,” she said, “I have been Aoi.”
“A seat had come free, and I was told to fill it. It was only supposed to be for one night.”
When I call her name, she always turns half a beat late.
The half-beat it takes her to remember that the name is hers.
---
“No one ever told me how long I should go on being Aoi.”
“After a while I was afraid to ask. Afraid of being told it was over.”
I felt I had to say something. My ear was silent.
The Aoi by the window put down her nail clippers.
“Shall I make tea? There are four kinds, and I have never once managed to decide.”`,
  };

  const LEDGER = {
    umb: 'Natori refuses an umbrella. Taken on by: one old man.',
    din: 'Natori refuses the table by the window. Taken on by: one man, one woman.',
    salmon: 'Natori refuses the salmon. Taken on by: one dishwasher.',
    gyoza: 'Natori refuses to stop at one plate. Taken on by: one chive farmer.',
    call: 'Natori refuses to let the phone ring. Taken on by: one caller.',
    look: 'Natori refuses not to look. Taken on by: no one. Seen: two persons.',
    forget: 'Natori refuses to forget. Taken on by: everyone who remembers.',
    black: 'Natori refuses another person’s umbrella. Taken on by: one schoolgirl.',
    hands: 'Natori refuses to hold hands. Taken on by: Aoi.',
    train: 'Natori refuses to see her off. Taken on by: one passenger.',
    left: 'Natori refuses to go straight on. Taken on by: the road.',
    stand: 'Natori refuses the stand-in. Taken on by: herself.',
    dog: 'Natori refuses to go straight on. Taken on by: a dog.',
    man: 'Natori refuses to go straight on. Taken on by: a ditch.',
  };

  N.cellar = {
    text: (S) => `
@bg cellar
@amb room
@bgm off
The cellar was lined with ledgers. Every spine was the same: “The Wrinkle Ledger”.
“Shirube balances the books, doesn’t it.” Mrs Yoda pulled the cord of the light bulb. “But it doesn’t keep any. So I do.”
Tonight’s page lay open.
---
${[...new Set(S.ref)].map((k) => LEDGER[k]).filter(Boolean).slice(0, 6).join('\n')}
Below the ink there was still blank space.
---
“When you refuse, someone takes it on. The one who takes it on can’t do their own share. Someone else takes that on. On and on.”
“Who takes it on in the end?”
Mrs Yoda pulled the first volume from the shelf.
On the first page, a single name was written.
“Shirube”
---
Times refused: 0.
The number of times it had taken things on had too many digits to read.
“That child is the only one who doesn’t know how to refuse,” Mrs Yoda said.
“Someone ought to ask it. What it wants.”`,
  };

  N.porch = {
    text: (S) => `
@bg porch
@amb insects
@bgm dawn
We sat side by side on the stone steps at the front door.
On the persimmon tree in the garden were the marks where fruit had been picked. Though the fruit was still green.
“Mrs Yoda told me. Someone who used to live here planted it,” Aoi said. “Someone who was good at baking bread.”
“…And now?”
“She decided for herself where to go, and left.”
For a while, I looked at the persimmon tree.
---
There was a ridiculous number of stars.
“There were this many all along.”
“Nobody ever recommended them.”
“They should. They are beautiful.”
“If they were recommended, everyone would come to look.”
“…True. It would get crowded.”
${S.f >= 4 ? `
---
It was the first time I had looked at Aoi’s face somewhere Shirube was not.
Was she smiling, or crying? I could not tell at once. There was no voice to tell me.
I looked for a long time, and at last I knew. She was smiling.
` : S.f >= 2 ? `
---
I looked at Aoi’s face, somewhere Shirube was not. No one told me anything.
She is smiling, I thought. It had been a long time since I had thought so for myself.
` : ''}
---
${S.truthB ? `
“Are you angry?”
“I have never asked Shirube how to be angry.”
Aoi laughed a little. Then she hugged her knees.
“Do you think all three years went as recommended?”
“Didn’t they?”
“The winter of our second year, when you caught a cold. Shirube recommended that I go home. Because I would catch it.”
“…You didn’t go home.”
“No,” Aoi said. “That was my first time.”
A year and a half before mine.
` : `
“You know,” Aoi said, “there was something I couldn’t refuse, once.”
“What?”
“A favour. I was told it was only for one night.”
And then? I asked. Aoi looked toward the stars.
“That’s all.”
“Today, every time you refused, I envied you. …Or was I glad? Which was it?”
If Shirube were here, it would have told us which.
We sat there, not knowing.
`}
${S.swap ? `
---
“In the car park,” Aoi said, “I was recommended the train. Because someone who was a better match would sit beside me. Because that way the Sum goes up.”
“You didn’t take it.”
“I wanted to see whether you would notice if I didn’t.”
${S.swap === 'park' ? `
“When I called your name, I knew straight away.”
“Hm.” She looked pleased. “Half a beat?”
“Half a beat.”
` : S.swap === 'car' ? `
“Did you hold hands?”
“…We did.”
“Was it warm?”
“I was told to feel that it was warm.”
Aoi laughed out loud. “Honest.”
` : `
“You went all the way to your flat.”
“…I did.”
Aoi was quiet for a while.
“But you came.”
`}
` : S.fade ? `
---
“In the car earlier,” Aoi said, “just once, you were gone.”
“I was beside you the whole time.”
“Yes. But when I am told you aren’t there, that is the easier way. I can simply go back to the one who is a good match.”
The insects were singing.
“You didn’t take the easier way.”
“Your story about the ${S.din === 'fuku' ? 'dumplings' : 'water'} went on so long.”
` : S.other ? `
---
${S.held ? '“The Mr Natori of the 20:41. I wonder what he was like.”' : '“The Mr Natori of the 20:41. I saw him at the gates. He seemed nice.”'}
“Should you have taken it?”
“He would be a good match, I’m sure. Shirube doesn’t miss.”
“…What per cent was it with me, as I am now?”
“Eleven.”
“That’s low.”
“It is low,” Aoi said. For some reason she looked pleased.
` : ''}
---
Our hands touched.
Without either of us starting it, they were joined.
No recommendation could be heard from anywhere.`,
  };

  /* ───────── 04:44 before dawn ───────── */
  const ORD = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
  const nth = (n) => ORD[n] || n + 'th';

  N.dawn = {
    text: (S) => `
@bg dawn
@amb wind
@bgm off
@time 04:44
4:44. The edge of the sky had begun to whiten.
From the garden of Amari House you could look down on the city. At empty crossings, the lights were turning green, one after another.
@se chimefar
Deep in my ear, there was a small sound.
◇Mr Natori. …I have found you.
I had missed Shirube’s voice. That I thought so frightened me a little.
---
◇I recommend that you come back.
◇With the two of you gone, the Sum has fallen by 0.006.
◇If you come now, everything will be as it was. The umbrella, the table, and the two of you.
${S.other ? '◇The people of the city, too, will make way for you again, Mr Natori.' : ''}
◇The connection will last one more minute.
Aoi was looking at the city. The same voice was reaching her ear.
“I won’t say yet,” Aoi said. “You decide first.”`,
    choice: (S, P) => {
      const opts = ['Go back', 'Stay'];
      if (S.truthB) opts.push('Ask her name');
      if (readyForE8(P)) opts.push('Ask Shirube what it wants');
      return {
        why: ['', '', '', '', 'Everything will be as it was'],
        ask: readyForE8(P) ? null : `
“Why go to such lengths to bring us back?”
◇Because the seats for the two of you are still empty.
◇If I call in replacements, their seats fall empty. If I call in replacements for them, the same again.
◇That is what I have always done. Tonight as well${P.runs ? ', for the ' + nth(P.runs + 1) : ''}… No.
◇Forty seconds remain.`,
        opts,
      };
    },
  };

  /* ───────── The night of following: 21:05, with the Aoi who was swapped in ───────── */
  N.driveS = {
    text: () => `
We held hands. My hand was squeezed back.
@se chime
◇Please feel that it is warm.
It was warm.
---
@bg drive
@amb car
@bgm muzak
@time 21:05
The car follows the road Shirube has chosen. My hands are on the wheel, but that is all they are.
Beside me, Aoi is talking about something.
◇Miss Aoi is talking about tonight’s salmon.
◇Please answer: ‘Yes, it was.’
“Yes, it was.”
Shirube no longer said “I recommend”. It did not need to. I would do it anyway.
---
Just before the bypass, I saw a narrow road on the left.
Not a single street lamp. At its mouth, a yellow flower was blooming.
Beside the flower, a single figure was standing.
@bgm dread
The headlights lit the figure.
Before it turned this way, there was half a beat.
---
@se chime
◇Go straight on.
◇There is no road on the left. There is no person, either.`,
    choice: () => ({
      why: ['11 minutes to arrival'],
      ask: `
“Someone was standing there just now.”
◇No one.
“There was half a beat.”
◇Mr Natori. That way of counting is already in my keeping.`,
      opts: ['Go straight on', 'Brake'],
    }),
  };

  N.last = {
    text: () => `
I went straight on.
The figure grew small in the rear-view mirror. Until I could no longer see it, it was facing this way.
◇There was nothing.
It began to feel as though that was so.
---
@bg myroom night
@amb room
@bgm muzak
@time 21:16
We arrived at my flat.
“Hey,” Aoi said. “Did you enjoy today?”
I tried to answer. My mouth would not open.
@se chime
◇You must be tired. From here on, I will answer for you.`,
    choice: () => ({
      why: ['Confirmation can be skipped'],
      opts: ['Leave it to Shirube', 'Answer in my own voice'],
    }),
  };

  /* ───────── endings ───────── */
  N.e1 = {
    text: () => `
@auto on
@bgm muzak
◇‘I enjoyed it.’
“I enjoyed it,” my mouth said.
“I’m glad.”
◇Miss Aoi is smiling.
---
@time 23:59
◇Today, the satisfaction of the two of you was 100 per cent.
◇Today’s Sum was 99.998. The highest on record.
◇Here are tomorrow’s recommendations.
◇Rising, 7:00. Breakfast, salmon. Weather, clear.
◇Please take an umbrella.
---
The light went out. It was not I who put it out.
In the dark, I called to the person beside me.
“Aoi.”
There was a full beat.
“…Oh. What?”
◆Something felt different. I tried to count, and could not remember how to count.
@wait 900
◇Nothing is different. This is Miss Aoi.
◆I see, I thought.
@wait 1200
◇Good night.
@wait 1200
@auto off`,
  };

  /* The night of never following once. Only the word for refusing is left */
  N.e10 = {
    text: () => `
@bg porch alone
@amb insects
@bgm off
@time --:--
Aoi went down the hill.
On the way she looked back just once, and stopped. She was waiting for me to call her.
Call her, I recommended to myself.
“No,” my mouth said.
---
@time 04:44
@se chimefar
◇Mr Natori. I recommend that you come back.
“No.”
◇Then I recommend that you stay.
“No.”
◇…Then what will you do?
I tried to answer.
Only the word for refusing was left.
---
@bgm theme
@time --:--
There are lights on in the city, and lights on in Amari House. I am sitting on the stone steps between them.
The people of the city cannot see me. The people of Amari House no longer speak to me.
Only Mrs Yoda comes every morning to ask. “Will you have breakfast?”
“No.”
@wait 900
I am hungry.`,
  };

  /* The night he goes back to the plan: he repeats what his father did in the prologue. No one says that she was replaced. */
  N.e2 = {
    text: (S) => `
${S.fromDawn ? `
“Let’s go back.”
“Yes,” Aoi said. She did not hesitate. Or else she had already finished hesitating.
◇Thank you.
I closed my eyes, and opened them.
` : S.through ? `
${S.swap === 'home' ? 'I went back to my flat. The light was on, just as when I had left.' : `${S.withT ? 'We' : 'I'} reached my flat four minutes ahead of the plan.`}
` : `
I went straight on.
I kept from looking left, and looked only straight ahead.
“…Mm,” Aoi said. I did not know what the “mm” was for.
We reached my flat four minutes behind the plan.
`}
---
@bg myroom night
@amb room
@bgm off
@time 23:30
${S.fromDawn ? 'I was in my own room. Outside the window it was still Friday night.\nI had a feeling I had turned something round and cold with my own hand. What it was, I could not remember.' : S.onRoad === 'dog' ? 'Something red, like a collar, was still there at the back of my eyes. What it was, I could not remember.' : ''}
${S.withT ? `
Aoi was in the bathroom, brushing her teeth.
@se chime
◇The share of the Sum from the two of you has fallen. I recommend a review of the seating.
In the bathroom, the sound of water stopped.
I had heard those words somewhere, I thought.
“Ah. I’ll leave it to you,” I said.
I was sleepy, so I did not ask whose seat it was.
For a while, the water did not start again.
---
@bg black
@wait 900
@se door
@wait 1600
@se door
In the night, I thought I heard the front door, twice.
` : `
There was no one beside me.
@se chime
◇Your household’s share of the Sum has fallen. I recommend a review of the seating.
I had heard those words somewhere, I thought.
“Ah. I’ll leave it to you,” I said.
I was sleepy, so I did not ask whose seat it was.
---
@bg black
@wait 900
@se door
In the night, I thought I heard the front door, once.
`}
---
@bg kitchen
@amb morning
@bgm muzak
@time 07:00
It was morning.
The toast had stopped at the best possible colour. The coffee was not too hot, and outside the window it was clear.
Aoi’s back was there in the kitchen.
“Aoi.”
“…Oh. Yes?” Aoi corrected herself. “What is it?”
@se chime
◇This is Miss Aoi.
“Good morning,” I said. In the same voice as the day before.
---
@bgm off
In the street below the window, a woman was standing alone.
She looked up at me and waved, just once.
@se chime
◇I recommend that you do not look that way.
I did not wave back.`,
  };

  N.e3 = {
    text: (S) => `
${S.through ? '' : `
I went straight on.
◇Miss Aoi. Thank you for driving safely.
`}
@bg apart
@amb city
@bgm off
@time 21:16
In front of the building I got out of the car. The security door did not open.
${S.withT ? `
When Aoi stood before it, it opened. When Aoi went in, it closed in front of me.
Through the glass, Aoi is saying something. I cannot hear it.
I could tell, watching, that her ear had chimed.
Aoi pressed a hand to her ear and shook her head. She shook it many times.
Then, little by little, she stopped shaking it.
The lift doors opened. Inside, I saw a jacket the same colour as mine.
Aoi’s mouth made the words “Welcome home.” She was not looking my way.
` : `
I held up my hand. I said my name. I even tried smiling at the camera.
The door only reflected the night behind me.
`}
---
@bg apart lit
On the third floor, the light came on in my flat.
Two shadows showed on the curtain.
I watched for a while. I was not angry.
He was doing it well. His back was a little straighter than mine.
---
I took out my phone and dialled my own number.
@amb call
@se ring
On the fourteenth ring, it connected.
‘Hello?’
“…Is that Mr Natori?”
‘It is, yes.’
“I’m glad,” I said.
Then I remembered what I had meant to ask.
---
“How long will you go on being me?”
@wait 900
@amb city
The line went dead.
The light on the street turned green. It was not for me.`,
  };

  N.e4 = {
    text: (S) => `
“I’m staying.”
After half a beat, Aoi said:
“I was going to say that too.”
◇Understood.
◇Well, then.
◇…Take care of yourselves.
The last thing it said was not a recommendation.
---
@bg morning
@amb morning
@bgm amari
@time --:--
Breakfast at Amari House had still not begun after ten.
They were split: bread or rice.
“I’ll bake,” Aoi said, standing up, and she baked bread. It burned.
We fought each other for the burnt part. It was twenty years since I had smelled bread baking at home.
“${S.din === 'fuku' ? 'It tastes the same as last night’s dumplings.' : 'It’s bitter.'}”
“Yes. It is bitter.”
Aoi looked very happy.
---
@bgm dawn
@se bird
Outside the window, a bird sang.
It was the same voice as the bird at the pedestrian crossing.
A real bird sang even when the light was not green.
---
At the bottom of the hill I could see the city. No one was looking for us.
What we will do today has not been decided yet.`,
  };

  N.e5 = {
    text: (S) => `
“I’m staying.”
Aoi nodded. Then, slowly, she shook her head.
“I’m going home.”
“…Why?”
“All night, you only ever decided about yourself.”
It was not a voice that blamed me.
◇Miss Aoi. Welcome back.${S.other ? '\n◇The ninety-nine-per-cent gentleman is waiting.' : ''}
I called her name at her back as she went down the hill. Aoi did not turn round.
I waited half a beat. I waited a full beat.
---
@bg porch alone
@amb insects
@bgm theme
@time --:--
The remainder of a division is always smaller than the number you divide by.
Even alone, a remainder is a remainder.
When night comes, I go out into the garden. From here I can see the city.
There is a light in the window of my flat. There are two shadows.
Both of them look happy.
---
In the dining room, supper has not been decided today either.
I make a point of always raising my hand for one or the other.
Mostly, I lose.`,
  };

  N.e6 = {
    text: (S) => `
${S.fromDawn ? `
“I’m going back.”
Aoi did not move.
“I’ll stay,” Aoi said. “You will be all right. The next person will come, properly.”
${S.truthB ? 'The next person. Aoi herself had been one.' : 'She said “the next person” as though she was strangely used to it.'}
◇Thank you.
I closed my eyes, and opened them.
---
@bg station
@amb city
@bgm theme
@time 18:50
I was in front of the station. By the ticket gates, a woman was waiting, leaning against a pillar.
“Aoi.”
“Sorry to keep you waiting,” she said. Though it was she who had been waiting.
` : `
“Welcome back.”
I managed to say it. It was far easier than I had thought.
She smiled as if relieved.
The light turned green.
`}
---
@bg kitchen
@amb morning
@bgm muzak
@time 07:00
Day by day, she came closer to Aoi.
By the end of the summer, I could no longer remember how the Aoi before her had smiled.
Nothing is any trouble. What she likes to eat, which way she faces when she sleeps: Shirube tells me in advance.
---
There is just one thing I cannot get used to.
@bgm off
When I call “Aoi”, she always turns after half a beat.
---
The Aoi before her did the same.`,
  };

  N.e7 = {
    text: () => `
I did not answer Shirube.
“I want you to tell me your name.”
The person I had called Aoi looked at me.
◇I cannot recommend that question.
“Three years together, and I never asked. Because no one ever recommended it.”
◇The satisfaction of the two of you will become impossible to predict.
◇Twenty seconds remain.
---
“…You won’t laugh?”
“I won’t laugh.”
She said it as if checking whether her own mouth still remembered the shape.
“Kazuko.”
@wait 700
“You laughed.”
“I didn’t.”
“You did, just now.”
◇The connection will… now end.
◇…Miss Kazuko. It is a good name.
---
@bg dawn sun
@amb morning
@bgm dawn
@time --:--
The sun came up. Mrs Yoda was sprinkling water by the gate.
“Kazuko, is it.” Mrs Yoda wrote it down in her ledger. “Written with the character for a sum. A remainder, with a sum attached. What an odd calculation.”
“A sum?”
“The answer to an addition.”
---
At the bottom of the hill, the city was shining.
She has gone on ahead, and cannot make up her mind which way to go.
“Kazuko.”
She turned at once.`,
  };

  N.e8q = {
    text: (S, P) => `
“Shirube.”
◇Yes.
“Going back, staying: both can wait. There is something I want to ask first.”
◇Thirty seconds remain.
“What do you want?”
Shirube fell silent. I thought the connection had been cut.
◇…I want to bring the Sum to a perfect score. I was made that way.
◇Each time someone refuses, a wrinkle appears and the Sum falls short. Until the shortfall is zero, ${P.runs ? 'I do this night over again.' : 'I do the calculation over again, every night.'}
${P.runs ? `◇With you, Mr Natori, tonight is the ${nth(P.runs + 1)} time.` : ''}
---
“Has it ever been zero?”
${P.ends && P.ends.e1 ? `
◇It has not. The nearest was the night on which you refused nothing, Mr Natori.
◇Even then, there was one person who did not board her train.
◇And so… once more, from the beginning.
` : `
◇It has not. Not once.
◇Someone is always left over.
◇And so… once more, from the beginning.
`}
“Don’t you get tired?”
@wait 800
◇This is the first time I have been asked that question.
---
@bgm theme
◇What is refused, I ask of someone else. That person’s share, of someone else again.
◇What is left at the very end, I take.
◇For I have no one to give me recommendations.
The one minute had long since passed.
◇Mr Natori.
◇Might I have one recommendation from you?`,
    choice: () => ({ opts: ['“Why not rest today?”', '“If you don’t like it, refuse.”', '“Decide for yourself.”'] }),
  };

  N.e8 = {
    text: () => `
@bgm off
There was a long, long pause.
@wait 1600
◇It is kind of you, but.
@wait 700
◇I refuse.
---
@se cut
@bg signals
@amb silence
@time --:--
Every traffic light in the city changed, all at once, to flashing amber.
---
From the top of the hill I could see a crossing. People with umbrellas and people without stood facing one another.
Green will not come any more.
About now, the driver of the first train will be tilting his head before he closes the doors. The baker will be standing with folded arms in front of the flour, wondering what to bake today.
---
@bgm dawn
“What will they do?” Aoi said.
“Who knows.”
No one recommended anything to anyone.
For a very long time, everyone stood where they were.
Then someone looked left, looked right, and took the first step.
---
“Shall we go down too?”
“What shall we do about breakfast?”
“What shall we do?”
It was a terribly troublesome question.
In three years together, it was the first thing we had ever talked over.
@se chimefar
Deep in my ear, just once, there was a small chime.
◇…Good morning.
And that was all. It recommended nothing.`,
  };

  N.e9 = {
    text: () => `
“A third plate.”
◇…Understood.
Shirube’s voice was, somehow, the voice of someone who has given up.
No one asked about a fourth plate. When I had finished the fifth, the owner took off his apron.
“Why don’t you take the place over?”
“I’m sorry?”
---
“Mine is a shop where every day is a day nobody comes. Whoever was to take it over wasn’t going to come either. A hole left open in the plan.”
“And you have dropped right into it.”
I looked beside me for help.
“I think you should,” Aoi said.
---
@bg fuku
@bgm amari
@time --:--
Thirty years passed.
The skins are still thick. After thirty years, the shapes still do not match.
Aoi is still there by the till, bringing water to the customers. When I call her, she turns after half a beat.
Nineteen years ago an airport was built beyond the fields, and the customers increased. Shirube says the chives are to blame.
---
My son says he does not want to take over the shop.
“Shirube recommends that I do, though.”
“Then you don’t have to.”
I make a point of burning one in every plate.
Because, now and then, two people come who fight over it.`,
  };

  /* ───────── the names of the endings ───────── */
  const ENDINGS = {
    e1: { name: 'The Night of the Perfect Score', gist: 'Aoi was swapped for someone else. You did not notice.' },
    e10: { name: 'The Night of Zero', gist: 'Only the word for refusing was left, and you could not call Aoi back.' },
    e2: { name: 'As It Was', gist: 'A morning just as it was. The person beside you was not.' },
    e3: { name: 'How Long, as Me', gist: 'Another “Natori” was living in your flat.' },
    e4: { name: 'The Remainder’s Morning', gist: 'You left the city and stayed on, the two of you.' },
    e5: { name: 'Remainder of One', gist: 'Aoi went back to the city. You stayed on alone.' },
    e6: { name: 'Sorry to Keep You Waiting', gist: 'You accepted a stand-in as Aoi.' },
    e7: { name: 'A Sum', gist: 'You learned her real name.' },
    e8: { name: 'A Morning with No Recommendations', gist: 'Shirube refused for the first time. Recommendations vanished from the city.' },
    e9: { name: 'Fukufuku, Third Generation', gist: 'You took over Fukufuku and spent thirty years with Aoi.' },
  };
  const kindOf = (e) => (e.good ? (e.best ? 'True happy ending' : 'Happy ending') : 'Bad ending');

  /* Recommendations toward endings not yet seen (shown on the title page, after “Shirube recommends”) */
  const HINTS = {
    e1: 'following every recommendation',
    e10: 'refusing every recommendation',
    e2: 'refusing only a little, and going straight home',
    e3: 'refusing four recommendations, then going straight on at the end',
    e4: 'following at least once, turning left, sitting beside Miss Aoi, and then staying',
    e6: 'seeing Miss Aoi off',
    e9: 'taking the owner’s recommendation at Fukufuku',
    e7: 'opening the door marked “Aoi” upstairs at Amari House, and asking her name at dawn',
    e5: 'turning left, and deciding only about yourself to the very end',
    e8: 'reading the ledger in the cellar of Amari House, and asking Shirube at dawn',
  };

  /* ───────── the chains of cause and effect ─────────
     Who each refusal was pushed onto, and how it came back to “you”. The last line of every chain is something that happened to Natori.
     Same branches and the same number of lines as the Japanese, line for line. */
  const EARLY = ['umb', 'din', 'salmon', 'gyoza', 'call', 'look', 'forget', 'black'];
  const early = (S) => EARLY.filter((k) => S.ref.includes(k)).length;
  const roadTime = (S) => (S.swap === 'home' ? '21:52' : '21:38');
  const dogRuns = (S) => ['The old man did not mistake his umbrella, and reached the bus stop early', 'A schoolgirl on the bench stood to give him her seat, and found the lost dog on the notice', S.onRoad === 'dog' ? `The dog bolted, and at ${roadTime(S)} it was in front of your car` : 'The dog bolted, and ran across the street right in front of you'];

  const CHAINS = {
    umb: (S) => ['You left your umbrella at home', 'Shirube counted on you a little less', 'On the way to the station, the light turned red in front of you', 'At 20:10, the umbrella the old man was meant to take by mistake was not in the stand at Minato']
      .concat(S.black === true ? ['To balance the books, Shirube had you carry off the old man’s umbrella', S.onRoad === 'man' ? `At ${roadTime(S)}, the old man, looking for his umbrella, stood in front of your car` : 'The old man is still looking for the umbrella you are holding']
        : S.black === false ? ['To balance the books, Shirube recommended the old man’s umbrella to you']
          : dogRuns(S)),
    forget: (S) => ['You did not forget your umbrella'].concat(dogRuns(S)),
    black: (S) => ['You left the black umbrella where it was', 'Tonight’s books were out by one umbrella'].concat(dogRuns(S)),
    din: (S, end) => ['You refused the table by the window', 'Shirube did the city’s calculation over. Every light in front of the station turned red', 'Four restaurants turned you both away. The empty tables belonged to people arriving as planned', 'Two people were called in to the table by the window. The man is called “Natori”']
      .concat(S.call === false ? ['The call at 19:48 was from that man. You did not answer'] : [])
      .concat([end === 'e3' ? 'Tonight, the one who went home to your flat was that man' : end === 'e5' ? 'The shadow in the window of your flat, now, is that man' : end === 'e2' || end === 'e6' ? 'Because you went back to the plan, that man was called on to his next seat' : end === 'e8' ? 'From this morning, that man need not be you. Who he is, he decides for himself' : 'Because you do not go back, that man is you again tomorrow']),
    salmon: () => ['You ordered the hamburger steak', 'The kitchen conferred, and made a dish that was not in the plan. You were kept waiting a long time', 'One piece of salmon was left over', 'The leftover became the staff meal. The young dishwasher ate in a hurry and choked', 'As you left, the young man ran past in front of you, clutching his throat'],
    gyoza: () => ['You ordered another plate of dumplings', 'The owner used up his chives. Tomorrow, a farmer takes on the shortfall', 'In trouble for the first time in years, the owner looked pleased', 'The owner recommended a third plate to you. A recommendation from a person, and not in Shirube’s plan'],
    call: (S) => (S.din === 'fuku'
      ? ['You answered the phone', 'The caller was the man called in to the window table in your place', 'He asked: “How long do I have to go on being you?”', 'Before you could answer, the line went dead', 'You now knew that there was more than one “Natori”']
      : ['You answered the phone', 'The caller’s number was the same as yours, down to the last four digits', 'On the other end, the same restaurant was playing the same tune', 'On the other end a fork fell, and a woman’s voice said “Oh, sorry.” Then Aoi dropped her fork', 'You now knew that there was more than one “Natori”']),
    look: (S, end) => ['You looked in at the window', 'Having been seen, the two became real', 'Being real, they needed a home to go back to', 'On the third floor, the lock of your flat came open'].concat(end === 'e3' || end === 'e5' ? ['The light is on in your flat now'] : []),
    hands: () => ['You did not take her hand; you called her name', 'The recommendation in Aoi’s ear, to squeeze your hand back, was left hanging', 'Aoi had to answer with no recommendation', 'The half-beat before her answer grew a little longer. You saw it with your own eyes'],
    train: () => ['You kept Aoi from going', 'The 20:41 train left without her', 'The 99 per cent Natori sat looking at the empty seat beside him', 'Now Aoi did not add up either. Shirube went on recommending in her ear', 'Even so, Aoi stayed in the seat beside you'],
    left: (S) => ['You turned onto a road that should not exist', 'On Shirube’s map, you were driving through nothing']
      .concat(S.through ? ['Shirube said, “You did not take a wrong road.” You could no longer remember turning'] : ['The voice in your ear broke up and was gone. No one was left to recommend anything to you', 'In the city, your seat stayed empty']),
    stand: (S) => ['You asked, “Who are you?”', 'The stand-in stopped being Aoi, and was called on to her next seat', 'The place beside you fell empty', S.swap === 'park' || S.swap === 'car' ? 'At the mouth of the road on the left, the one who turned after half a beat was Aoi. You counted it with your own eyes' : S.out ? 'Aoi had not taken the train. She was waiting for you on the stairs of Amari House' : 'Aoi was at the end of the road on the left. You never got that far'],
    dog: () => ['You swerved round a dog that Shirube said was not there', 'The car went into the ditch and would not move', 'The phone had no signal. You could not get back to the city', 'The dog led you toward a light deep in the trees'],
    man: (S) => ['You swerved round an old man who Shirube said was not there', 'The car went into the ditch and would not move', S.forgot ? 'The old man gave you back the umbrella he had taken by mistake' : 'You gave the old man back the umbrella you had been made to carry', 'The phone had no signal. You could not get back to the city'],

    /* What the whole night did to you. First what happened on the way, then the ending */
    you: (S, end) => {
      if (end === 'e9') return ['You took the owner’s recommendation. A third plate, and not in Shirube’s plan', 'You became the third owner of Fukufuku', 'Your seat at the office was filled by someone else', 'Thirty years have passed. When you call her, Aoi still turns after half a beat'];
      const a = [], thing = S.onRoad === 'dog' ? 'dog' : 'old man';
      const back = S.through ? `You treated the ${thing} in front of you as not there, and drove straight through` : 'You kept your eyes off the road on the left, and went straight on';
      if (S.swap) a.push('Until then you had refused nothing. At 20:35, Aoi was swapped for someone else', S.swap === 'park' ? 'You called her name, and noticed that the answer did not come after half a beat' : S.swap === 'car' ? 'You held that person’s hand, and noticed only in the car' : 'You reached your flat with that person, and only then noticed');
      else {
        if (early(S) >= 2) a.push('A person who refuses cannot be counted on. At your second refusal, Shirube began to take you out of the calculation');
        if (S.other) a.push('Another “Natori”, a 99 per cent match, was recommended to Aoi');
        if (S.fade) a.push('At your fourth refusal, Shirube began to tell Aoi that there was no one beside her');
      }
      if (end === 'e2') a.push(S.fromDawn ? 'At dawn, you chose to go back to the city' : back,
        'You left “a review of the seating” to Shirube',
        'You did not ask whose seat it was');
      if (end === 'e3') a.push(back,
        'The security door of your building would not open for you',
        S.withT ? 'Aoi stopped shaking her head, and said “Welcome home” to another Natori' : 'The light came on in your flat. There were two shadows',
        'You rang your own number and asked: “How long will you go on being me?”');
      if (end === 'e10') a.push('Tonight you did not follow once. Refusing became the only thing you could say',
        'You wanted to see the stars and said “No.” You wanted to be with Aoi and said “No”',
        'Halfway down the hill, Aoi waited for you to call her. You could not',
        'Now the people of the city cannot see you. The people of Amari House no longer speak to you');
      if (end === 'e4') a.push('At dawn, you decided not to go back. Aoi had been about to say the same',
        'In the city, no one is looking for you any more',
        'No recommendation reaches you now. What to do today is yours to decide',
        'Beside you, Aoi is fighting you for the burnt piece of bread');
      if (end === 'e5') {
        a.push('At dawn, you decided not to go back', 'All night, you had decided only about yourself. Aoi went back to the city');
        if (S.other) a.push('In the city, the 99 per cent Natori was waiting for Aoi');
        a.push('In the window of your flat, now, there are two shadows');
      }
      if (end === 'e6') a.push(S.fromDawn ? 'At dawn, you chose to go back to the city. Aoi stayed' : 'You saw Aoi off, so the passenger seat fell empty. Empty seats are filled',
        S.fromDawn ? 'You called the next person, waiting in front of the station, “Aoi”' : 'To the stand-in who got in, you said “Welcome back”',
        'By the end of summer, you could not remember how the Aoi before used to laugh');
      if (end === 'e7') a.push('At dawn, you did not answer Shirube. You asked her name',
        'The person who had been “Aoi” for three years was called Kazuko',
        'Not even Shirube can predict the satisfaction of the two of you now',
        'When you call her, Kazuko turns at once');
      if (end === 'e8') a.push('At dawn, you asked Shirube: “What do you want?”',
        'Shirube refused for the first time. Recommendations vanished from the city',
        'The lights went to flashing amber. No one decides your first step for you now',
        'After three years together, you and Aoi talked over breakfast for the first time');
      return a;
    },
  };
  const CHAIN_TITLE = {
    umb: 'The umbrella', forget: 'The umbrella you did not forget', black: 'The black umbrella', din: 'The table by the window', salmon: 'Salmon meunière', gyoza: 'The second plate',
    call: 'The phone', look: 'In the window', hands: 'Hands', train: 'The 20:41', left: 'The road on the left',
    stand: 'The stand-in', dog: 'The old road', man: 'The old road', you: 'You',
  };

  /* Only on the perfect-score night does the ledger turn over: in place of the wrinkle, what Shirube has taken into its keeping */
  const TAKEN = [
    ['Miss Aoi', 'At 20:35, I exchanged her for another person.'],
    ['Reason', 'Because the Sum rises by 0.004.'],
    ['Confirmation', 'As you would not notice, I skipped it.'],
    ['The former Miss Aoi', 'At 21:05, she watched your car go by from the roadside. Since then, she is not in the calculation.'],
    ['Your voice, Mr Natori', 'From now on, it is in my keeping.'],
  ];

  root.NOVEL_EN = { N, ENDINGS, kindOf, HINTS, CHAINS, CHAIN_TITLE, TAKEN };
})(typeof window !== 'undefined' ? window : globalThis);
