// Hidden words for each level, grouped by length. Harder levels use rarer and trickier words.
import type { LevelId } from '../../game/levels';

const list = (words: string) => words.trim().split(/\s+/);

export const LEVEL_WORDS: Record<LevelId, Record<number, string[]>> = {
  beginner: {
    3: list(`cat dog sun hat bed cup red big run sit box bus car cow day ear egg eye fan fox gum hen ice jam jar key leg
      lip map mud net nut pan pen pet pig pot rat rug sky ten toe top toy van web zoo ant arm art bag bat bee boy
      cap cut dig dry fly fun hot ink`),
    4: list(`book tree fish bird milk cake door hand foot rain snow moon star ball bear boat bone cold cook corn desk
      dish doll drum duck face farm fire flag food fork frog game gate gift girl goat gold hair hill home horn
      jump kite lake lamp leaf lion lock love mail meat nest nose pear pink play pond rice ring road rock roof
      rope rose sand ship shoe shop sing soap sock soup swim tail tent toad town`),
  },
  easy: {
    4: list(`able acid aged also area army away baby back bank base bath beat bell belt best bill blue body born both
      bulk burn busy call calm came camp card care case cash cast cell chat chip city club coal coat code come
      copy core cost crew crop dark data date dawn deal dear debt deep deny dial diet dirt disc disk done dose
      down draw drop dual duke dust duty each earn ease east easy edge else even ever exit`),
    5: list(`apple beach bread chair clock cloud dance dream earth field flame fruit glass grape green heart honey horse
      house juice lemon light money mouse music night ocean paint paper party peach piano pizza plane plant queen
      river robot sheep shirt smile snake spoon sugar table tiger toast train water whale wheat zebra brush candy
      chalk`),
  },
  intermediate: {
    5: list(`added array belly berry bobby bloom booth brook buddy bunny cabin cheer chili civic cocoa comma daddy dizzy
      droop eerie fluff funny geese goofy gorge guppy happy hippo issue jelly jolly kitty knock llama lolly mamma
      merry mimic mommy muddy nanny ninja onion otter penny poppy puppy radar refer roomy sassy silly skill
      spell steel sweet teddy tooth tummy verve vivid`),
    6: list(`animal basket bottle bridge butter button candle carrot castle cherry circle coffee cookie cotton dinner
      doctor dragon engine family farmer finger flower forest friend garden ginger guitar hammer island jacket
      jungle kitten ladder lesson letter little market mirror monkey mother nature needle orange palace pencil
      pepper pillow planet pocket rabbit rocket school silver simple sister spider spring summer ticket tomato
      travel tunnel turtle violin window winter yellow`),
  },
  advanced: {
    6: list(`abacus accept assess attire banner barrel beetle bellow bobbin bonnet breeze buffet bumble caress cellar
      cobweb collar cuddle dagger dapper effort emblem fathom fiddle fillet fossil gallop gossip hamlet hiccup
      hollow kennel lagoon mallet mammal meddle muffin mussel nibble nozzle paddle parrot pebble pollen puddle
      puzzle quiver raffle ripple rubble saddle settee sizzle tattoo teapot tiptoe toffee tussle waffle wallet
      wobble zipper`),
    7: list(`address balloon bassoon blossom buffalo cabbage caribou chimney collect compass cottage cushion dessert
      dilemma embassy essence eyelash giraffe glimmer gorilla grammar gristle hammock harness horizon
      iceberg juniper kingdom lantern lettuce luggage mammoth message million mission mustard narrate opossum
      parasol parsley passage pattern penguin pretzel raccoon rainbow satchel scissor shallow shimmer skillet
      slipper sparrow steeple success suggest tornado trellis trigger trumpet tuition unicorn vanilla village
      voyager whisper whistle`),
  },
  expert: {
    7: list(`abandon alchemy amateur ancient anxiety aquatic archive article bargain bicycle biscuit bizarre boulder
      cabinet caravan cascade century citadel climate cluster compose conceal crimson crystal curious current
      cyclone deficit deliver dolphin eclipse emerald emperor enchant examine explore fashion fiction foliage
      fortune freight gallery gateway genuine gesture glacier gondola harvest hexagon imagine inspire journey
      justice kestrel leopard liberty machine mineral miracle mystery network obscure octagon orchard outpost
      pageant panther pilgrim plateau prairie pyramid quarrel quantum reptile scholar serpent stadium sundial
      texture thunder triumph utensil venture vintage volcano voltage whimsey`),
    8: list(`absolute alphabet ambition antelope aquarium argument asteroid attitude backpack baseball bathroom birthday
      bracelet calendar campaign cardinal carnival ceremony champion chestnut cinnamon computer corridor
      creature cylinder daffodil darkness daughter dinosaur discover elephant envelope equation exercise festival
      flamingo fountain gemstone hedgehog highland hospital innocent kangaroo keyboard language lemonade magnetic
      marathon medicine midnight mosquito mountain mushroom necklace notebook ornament painting pavilion pleasure
      porridge question railroad reindeer sandwich scorpion seashore sentence shoulder skeleton snowfall squirrel
      strength suitcase sunshine surprise swimming teaspoon tortoise treasure triangle umbrella universe vacation`),
  },
  master: {
    5: list(`abbey affix askew axiom azure buxom cinch crypt dowry epoch fjord fuzzy gauze gnash jazzy jiffy khaki knave
      lymph mummy nymph phlox quaff quash rhyme shyly skiff thyme wrung zilch zonal`),
    6: list(`abrupt bikini bureau cobalt exodus fickle flaxen gazebo gnarly hyphen icebox jigsaw jockey jovial larynx
      luxury oxygen pizazz quartz rhythm scythe sphinx squawk sylvan syzygy vortex wheezy zenith zigzag
      zodiac zombie`),
    7: list(`awkward buzzard buzzing dizzily equinox exhaust fuchsia gazette glyphic jackpot jasmine jawbone jukebox
      keyhole kinetic mystify phantom pharaoh pizzazz quetzal quibble quixote rhubarb squeeze syringe twelfth
      vaulted xylitol zealous`),
    8: list(`aqueduct blizzard chipmunk cynicism euphoria flapjack fluently hypnotic jeopardy jubilant kerchief knapsack
      mnemonic mystique obsidian pharmacy physique quagmire quandary quixotic sapphire symphony syndrome vanquish
      vexation whiplash wizardry zeppelin zucchini`),
  },
};
