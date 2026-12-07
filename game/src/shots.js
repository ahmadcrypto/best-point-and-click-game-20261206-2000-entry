// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from
// a fresh world by calling the same handlers a player's clicks call — open the bottle, shake the
// palm, open the chest, talk to the parrot, light the fire — so the frame is what a real game
// looks like at that point, and the same seed always gives the same frame.

import { STEP, SUN_SECONDS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/** Seconds of daylight the start scene has already used, so the sun is up and the sky is bright. */
const START_SUN_SECONDS = 8;
/** How far into the day the play scene sits: afternoon, the sun low enough to feel the hurry. */
const PLAY_SUN = 0.45;
/** How far into the day the end scene sits: late afternoon, warm light on the rescue. */
const END_SUN = 0.8;

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best rescue time to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SUN_SECONDS / STEP; index += 1) world.step(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  // The play scene: the bottle opened, the palm shaken, the chest opened, the parrot's hint on
  // screen and the flint picked up — the inventory holds both objects, the fire pit holds dry
  // leaves, and the player is one click from the rescue.
  const state = world.state;
  world.clickAt(430, 530);
  world.clickAt(1040, 380);
  world.clickAt(215, 520);
  world.clickAt(958, 280);
  world.clickSlot(1);
  state.sun = PLAY_SUN;
  state.elapsed = PLAY_SUN * SUN_SECONDS;
  if (name === 'end') {
    // The end scene: the flint meets the dry leaves, the fire is lit, and the ship is on the
    // horizon — the rescue itself, drawn in the play screen so the whole island shows.
    world.clickAt(650, 520);
    state.sun = END_SUN;
    state.elapsed = END_SUN * SUN_SECONDS;
    return { screen: SCREEN_PLAY, best: Math.round(state.elapsed) };
  }
  return { screen: SCREEN_PLAY, best: 0 };
}
