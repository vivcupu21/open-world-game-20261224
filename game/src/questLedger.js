// questLedger.js — the one great task of Ember Vale, told as a ledger of stages.
// Each stage names its objective marker, its reward and the words the HUD shows,
// so the player always knows the task, the route and what finishing it pays.

const questStages = [
  { id: 'ledger', title: 'The Dark Beacon',
    task: 'Speak with Elder Marrow by the village well',
    marker: 'village', reward: 0,
    journal: 'Nine winters dark. The vale wants its beacon back.' },
  { id: 'shards', title: 'Five Ember Shards',
    task: 'Gather ember shards at the mill, grove, falls, ruin and bridge',
    marker: 'windmill', reward: 40,
    journal: 'Each shard remembers a piece of the old flame.' },
  { id: 'beacon', title: 'Light the High Beacon',
    task: 'Carry the five shards up the beacon stair and light the fire',
    marker: 'beacon', reward: 120,
    journal: 'When it burns, every road in the vale is a road home.' },
  { id: 'sail', title: 'Cross Mirror Lake',
    task: 'Take Odo\u2019s sailboat from Lantern Harbour to the Isle of First Light',
    marker: 'shrine', reward: 80,
    journal: 'Beacon-light on the water. The shrine bell is waiting.' },
  { id: 'bell', title: 'Ring the First Bell',
    task: 'Ring the shrine bell and bring the dawn back to Ember Vale',
    marker: 'shrine', reward: 200,
    journal: 'One ring for the road behind you, one for the road ahead.' },
  { id: 'done', title: 'Lantern Road Complete',
    task: 'The vale is lit end to end — roam free, on foot, horse or sail',
    marker: 'village', reward: 0,
    journal: 'Wren of Tallow Village, keeper of the Lantern Road.' },
];

function stageByIndex(index) {
  return questStages[Math.min(index, questStages.length - 1)];
}

function questProgressText(state) {
  const stage = stageByIndex(state.stage);
  if (stage.id === 'shards') return `Ember shards  ${state.shards.size} / 5`;
  if (stage.id === 'beacon') return state.beaconLit ? 'Beacon lit' : 'Shards ready — climb!';
  if (stage.id === 'sail') return state.sailing ? 'Sailing Mirror Lake' : 'Boat waits at the harbour';
  if (stage.id === 'done') return `Reward earned  ${state.coins} sun-coins`;
  return stage.title;
}
