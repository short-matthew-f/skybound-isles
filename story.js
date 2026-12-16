// Each chapter has six story maps and a three-map optional expedition.
export const story = [
{
 town:'Gullhaven', title:'The missing morning', terrain:'coast', travel:'Walk',
 elder:'Ida • lighthouse keeper', guest:'Pip', skill:'Sea spray', effect:'Restore 30% life and strike',
 intro:["At dawn the lighthouse went out. I wound the clock, trimmed the wick, even shouted at the sun. Then the tide went UP.","My apprentice Pip followed a trail of wet footprints to the old beacon. Take my pack. Anything you can fit into it will lend you its power.","Cross the meadow and find that boy. If the lamp is still dark, bring its heart back to me."],
 areas:'Honeygrass|Saltwind Bluff|Tern Woods|Flooded Steps|Lens Gallery|Old Beacon|Nettle Copse|Smuggler Cut|The Underdock',
 lines:['My boots are full of little fish. Something is drinking the sea through the lamp!','Found Pip’s brass whistle in a nest. The gulls have been trying to sound the alarm.','The steps have salt on their undersides. Even the waves are falling upwards.','The first light was given freely. The second was stolen. Who wrote that on the lens?'],
 join:'You came! I swam through the window. There’s a crab up there wearing the whole lamp as a hat. Give me a turn and I’ll patch you up.',
 boss:'Old Wick', warning:'The beacon uproots itself. In the glass you see a second sun, black as a pupil.',
 end:'A wet brass key drops out. Pip reads the tag. “Property of the sky city. Return via the Pearl Channel.” Ida lends you her little sloop.',
 npc:['Nell • net maker','Orris • ship cook','June • retired thief'],
 quests:[['Knots in the dark','My sister tied a knot for each day at sea. Find her net at Saltwind Bluff.','She’s alive! This knot means “save me the corner bunk.”'],['Crab cakes','Four scraps out there ought to fill my stew pot. I can pay in gems.','Pull up a stool. This one tastes almost like chicken.'],['One last job','My old crew hid Ida’s pension under the docks. Get past their lookout.','She never knew I took it. Would you leave it on her sill?']],
 lore:'The keeper used to sing a note across the water. Eight islands would answer in turn.',
 enemies:[0,1,2], notes:'Sea lavender|Brass key|Torn sail'
},
{
 town:'Pearl Quay', title:'A debt to the sea', terrain:'sea', travel:'Sail',
 elder:'Captain Oona',guest:'Reef',skill:'Undertow',effect:'Heavy magic and break armor',
 intro:['Hand over that key. Hm. My husband cut these teeth for a man with feathers where his ears should be.','He sailed after his customer. Sent me a pearl with his voice inside. Listen.','“Sink the chain before it pulls us all up.” Sail east. The chain goes down near the Maw.'],
 areas:'Glass Strait|Singing Shoal|Salt Mirror|Whale Road|Chain Reef|The Maw|Fin Lagoon|Broken Keels|The Bell Wreck',
 lines:['A whole school of silver fish hangs motionless just above the waves.','A pearl hums in your palm. You hear a hammer falling on brass.','My father made keys. I make currents. We both open doors.','Strange. These links are hollow pipes. I can hear the sea rushing through them.'],
 join:'I’m Reef. Don’t tell Mother I stowed away. If you pull the tiller, I can turn a whirlpool inside out.',
 boss:'Sable Current', warning:'The chain curls into a living knot. A voice in a pearl cries out for air.',
 end:'The serpent dives, taking the broken chain down with it. A diving bell surfaces. Inside, Reef’s father points to the sea caves. “Someone’s been mining our rain.”',
 npc:['Ulu • pearl diver','Finch • castaway','Captain Bone'],
 quests:[['Yesterday’s voice','My first laugh is inside a pink pearl on Singing Shoal. I’d like my daughter to hear it.','She laughed too. Same little hiccup.'],['Safe passage','Beat six beasts here. My raft is made of biscuits. I have my doubts.','I made it. Only had to eat the rudder.'],['A captain’s courtesy','The Bell Wreck is still ringing for help. Silence its guardian so the crew can sleep.','Hear that? Just waves. Thank you.']],
 lore:'The people of the shoals store their last words in pearls. Once a year the whole beach speaks.',
 enemies:[1,0,3]
},
{
 town:'Lumen Hollow',title:'The dark below',terrain:'cave',travel:'Descend',
 elder:'Ves • moth archivist',guest:'Nim',skill:'Night silk',effect:'Strike and stun for a turn',
 intro:['Fold your wings, stranger. Oh. Forgive me. I’ve only seen surface folk in woodcuts.','The miners found a river running up the wall. When we drank from it we forgot the names of our children.','Bring back a drop from the Mother Web. Mind our lanterns. We write our memories in flame.'],
 areas:'Mica Lift|Fossil Beds|Glowcap Run|Ink River|Silk Mill|Mother Web|Lost Library|Wax Vault|Forgotten Tomb',
 lines:['A fossil of a winged child clutches a tiny map of the sea.','The miners have written names on the insides of their helmets.','My lantern says I used to be a dentist. That explains the little mirror.','The web is a sieve. It strains memories out of water and spins them into silk.'],
 join:'My lantern says “Nim, age forty, afraid of spiders.” Let’s prove one of those wrong.',
 boss:'Velvet Matron',warning:'A thousand threads tighten. Each sings in a different child’s voice.',
 end:'The silk unravels. Names come tumbling back, including one you’ve never heard. Aster, the sky child who built the lamps. A furnace glows beyond the east tunnel.',
 npc:['Lex • scribe','Min • lamplighter','Poet Ash'],
 quests:[['False teeth','A red notebook in the Fossil Beds holds my real name. Please don’t read past page one.','I was a dentist too? Nim owes me half a practice.'],['A light supper','Win six fights to feed the glowcaps. They live on noise.','I heard every crunch. Take some for the road.'],['The final stanza','My last poem is carved on my grave. Defeat the thing that sits there.','“I listened so long that I became the song.” Now I remember.']],
 lore:'An ink rubbing shows the eight lamps connected by veins to a single floating city.',
 enemies:[3,4,6]
},
{
 town:'Kilnfall',title:'A feather of fire',terrain:'fire',travel:'Climb',
 elder:'Bram • glassblower',guest:'Cinder',skill:'Flare kick',effect:'Triple physical strike',
 intro:['You’re looking at the last glassworks in the world. We make windows for the stars. Used to, anyway.','Aster came through with a broken heart. Literal glass, leaking rain. I told her I could mend it with a phoenix feather.','She took the entire bird. Follow the sparks to the caldera. We need just one feather for the crossing.'],
 areas:'Cinder Track|Flint Quarry|Copper Grove|Fireworks|Ash Arcade|The Caldera|Soot Gardens|Red Aqueduct|Old Crucible',
 lines:['A row of glass hearts. Each has cracked in precisely the same place.','The quarry wall reflects you as a little child with wings.','Aster didn’t take the bird. She asked it a question and it followed her home.','How long can a heart beat for a city that refuses to wake up?'],
 join:'Don’t tell Bram but I’m made of glass too. He thinks I haven’t worked it out. Want to see what these legs do?',
 boss:'The Kindling',warning:'A mountain of feathers shudders. Its embers spell a question. “Would you burn for them?”',
 end:'A single feather floats into your hands. Cinder holds it to the key. Steam blooms into a sea chart of the distant Rain Republic.',
 npc:['Moss • gardener','Soot • fire eater','Lady Opal'],
 quests:[['A stone that grows','Find the black seed in Flint Quarry. My garden needs shade.','It’s already taller than my house.'],['Encore','Win six fights so my audience thinks the volcano is erupting.','Standing ovation! They ran all the way home.'],['Inheritance','The old crucible holds my first face. Defeat its keeper.','Let the glass melt. I’ve grown fond of my wrinkles.']],
 lore:'Aster was appointed keeper for a single night. The city has been asleep for three hundred years.',
 enemies:[2,5,4]
},
{
 town:'Rain Republic',title:'The upside-down fleet',terrain:'sea',travel:'Sail',
 elder:'Senator Brine',guest:'Vela',skill:'Rain dance',effect:'Refill focus and heal 45%',
 intro:['Our law is clear. A visitor must bring a drop of foreign rain. Ah, there’s one on your sleeve. Welcome.','A girl from above bought all our ships with a promise of eternal summer. Now they hang upside down over the trench.','Cut them loose. If you find my daughter Vela, tell her she has my vote.'],
 areas:'Cloud Sound|Blue Narrows|Rain Market|Upside Bay|Anchor Field|Star Trench|Soap Sea|Coral Stair|Tempest Eye',
 lines:['Bottled rain stands in rows. Each label bears the name of a missing village.','A rope ladder dangles from the clouds. Someone has been climbing down at night.','I stood for election on a platform of longer winters. I miss my mittens.','There’s a cargo manifest. Every ship is full of beds.'],
 join:'Father voted for me? That makes two. I was running against the weather. Let me show you how I campaign.',
 boss:'Admiral Eight',warning:'A tentacle salutes. Seven more hoist the fleet like a crown.',
 end:'The ships come down gently, cradling sleeping passengers. Each wears a silver wing. A glider pilot waves from a raft of clock parts.',
 npc:['Pell • postman','Nacre • judge','Little Squall'],
 quests:[['Dead letters','My mailbag fell in the Blue Narrows. Please rescue the stamps first.','A thousand apologies, delivered on time.'],['Trial by tide','Seven wins will settle the matter of whether you are legally a fish.','The court finds you delicious.'],['My missing thunder','Beat the thief at Tempest Eye. It stole my voice.','THANK YOU. Sorry. Indoor thunder.']],
 lore:'The beds have little labels. Someone has been finding homes on the surface for the people of the sky.',
 enemies:[1,6,0]
},
{
 town:'Brass Landing',title:'The wind engine',terrain:'ruins',travel:'Dock',
 elder:'Pilot Tal',guest:'Cog',skill:'Overclock',effect:'Strike and charge next hit',
 intro:['My airship will fly again when that clock starts ticking backwards. That’s a diagnosis.','The engine steals seconds from tomorrow. My mechanic quit in protest and took the mainspring to the old foundry.','Bring him back. I think I finally understand what he was trying to tell me.'],
 areas:'Pendulum Way|Gear Orchard|The Dial|Clock Factory|Minute Hand|Hour Zero|Rust Canal|Doll Workshop|The Prototype',
 lines:['The clocks are moving again, counting down instead of up.','A tree bears little brass eggs. One hatches a fully grown grandfather clock.','Tomorrow belongs to the young. I offered Tal a machine that runs on yesterday instead.','Give it a memory and it will fly. You don’t get to keep the memory.'],
 join:'Cog, former mechanic. I resigned at noon and again at eleven. You can never be too sure around here.',
 boss:'Father Brass',warning:'The last minute of the world is wound tight between two horns.',
 end:'Tal feeds the engine the memory of his first flight. As the airship rises he grips your hand. “Is it always this beautiful?”',
 npc:['Tock • collector','Bee • engineer','Dolly Nine'],
 quests:[['Twice bitten','Recover my pocket watch from Gear Orchard. Wear gloves.','Its teeth came in last Tuesday.'],['Stress test','I need seven field victories to certify this pack for flight.','It passed. You owe me one clipboard.'],['First of my kind','Go to the Prototype. Stop the machine that keeps making copies of me.','For the first time, I have a birthday of my own.']],
 lore:'Every year the floating city sinks a little. Its lamps drink more water to keep it aloft.',
 enemies:[4,5,7]
},
{
 town:'Cirrus Gate',title:'Above the last cloud',terrain:'sky',travel:'Fly',
 elder:'Sister Altair',guest:'Lark',skill:'Sun lance',effect:'Triple magic strike',
 intro:['When Aster sent us down we refused. We are the gate choir. Who would sing the sun through the door?','Then we saw the empty seabed. We have sung so loudly we could not hear you calling.','Fly to the Zenith. The lion knows the word that opens the city. He has never let a mortal pass.'],
 areas:'Kite Drift|Cloud Garden|Sunward Reach|Halo Pass|Silver Choir|The Zenith|Moon Lagoon|Quiet Storm|Rainbow End',
 lines:['Below you, the islands sit like stepping stones in a shrinking pond.','The wind carries the sound of eight bells ringing out of time.','I have been mouthing the words for decades. Nobody noticed.','The password is a rest. How do you sing a silence?'],
 join:'Lark, third soprano. I’d like to hear a wave break just once before the sea is gone.',
 boss:'Solis the Proud',warning:'The lion opens its mouth. Every sound in the world stops.',
 end:'In the silence you hear a child crying. The lion bows. Behind him the city gate is open, its lock exactly the shape of your brass key.',
 npc:['Fenn • kite maker','Nimbus • shepherd','Iris • painter'],
 quests:[['A tail of silk','Find the last strand of night in Cloud Garden. My kites keep getting sunburn.','Look up tonight. That tiny patch of dark is mine.'],['Counting clouds','Win seven fights and scare my flock back here.','All ninety-nine. The last one is asleep in my hat.'],['The eighth color','At Rainbow End a beast has swallowed a color. Free it.','I can only see it when my eyes are shut.']],
 lore:'The guardian was built to keep the sleeping people safe from those who might try to wake them.',
 enemies:[2,7,6]
},
{
 town:'Aurelia',title:'The hollow sky',terrain:'palace',travel:'Fly',
 elder:'Aster • last keeper',guest:'Echo',skill:'Reprise',effect:'Heavy strike and heal 35%',
 intro:['You took so long. I sent the key down in the first drop of rain.','The city was built to save us from a flood. Now it’s making another one. I tried to send everyone down, but the heart keeps dreaming them back.','My shadow is still in there. Take her with you. When the dragon wakes, you’ll have to decide where we land.'],
 areas:'Empty Avenue|Garden of Beds|Glass Chapel|First Dream|Last Dream|The Hollow Heart|West Wing|Cradle Vault|Unwritten Room',
 lines:['A breakfast table laid for hundreds. The tea is still warm.','Every bed is empty except one. A small girl grips a brass key in her sleep.','I was the part of her that wanted to go home. She locked me in a mirror.','This is the first time I’ve seen my hands without glass between us.'],
 join:'Call me Echo. I remember what she forgot. The flood ended three hundred years ago.',
 boss:'Nocturne',warning:'The city takes a breath. “If I let them wake,” asks the dragon, “who will dream of me?”',
 end:'The dragon folds its wings. Rain pours down over the islands. At last you can see the floor of the sky. Two slots wait for the brass key.',
 npc:['Nox • dreamer','Valor • doorman','Rue • novelist'],
 quests:[['Morning tea','The recipe for dawn is in the Garden of Beds. I’m ready to wake up.','It’s just hot water and a slice of lemon. Perfect.'],['Last watch','Win eight victories to give the old guard a chance to rest.','I can finally put this hat down.'],['An honest ending','Beat the beast in the Unwritten Room. I want the last page back.','I’ll leave it blank. It belongs to you.']],
 lore:'The original plan shows a second floating city on the other side of the world.',
 enemies:[7,4,6]
}]
export const endings=[
'You turn the key toward the sea. Aurelia settles in the channel like a ninth island. Ida lights the lamp. This time, nine voices answer. A tenth, faint and far to the west, sings a different tune.',
'You turn the key toward the wind. Aurelia breaks into a fleet of little flying homes. As Pip learns to steer, a dark shape crosses the western sun. Another city, still dreaming.']
story.forEach((region,i)=>{
 region.areas=region.areas.split('|')
 region.hunt=[4,6,6,6,7,7,7,8][i]
})
