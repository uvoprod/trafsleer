// Every word a story may use, with the label people see. The editor, the engine and (later) the AI all read this list,
// so a story can never ask for something the engine can't draw.
export const PLACES = { court: 'Basketball court', street: 'Street', school: 'Classroom', office: 'Office', bedroom: 'Bedroom', space: 'Moon' };
export const KINDS = { person: 'Person', cat: 'Cat', dog: 'Dog', robot: 'Robot', alien: 'Alien' };
export const PROPS = {
  car: 'Car', rocket: 'Rocket', phone: 'Phone', pizza: 'Pizza', burger: 'Burger', banana: 'Banana', crown: 'Crown', money: 'Money',
  trophy: 'Trophy', bomb: 'Cartoon bomb', toilet: 'Toilet', tv: 'TV', gift: 'Gift', chair: 'Chair', mic: 'Microphone',
};
export const MOODS = { happy: 'Happy', sad: 'Sad', shock: 'Shocked', angry: 'Angry' };
export const ACTIONS = {
  intro: 'Line up', talk: 'Talk', walk: 'Walk', dance: 'Dance', cheer: 'Everyone cheers', sad: 'Sad', shock: 'Shocked',
  argue: 'Argue', chase: 'Get chased', hold: 'Hold something up', reveal: 'Something drops in', drive: 'Drive something',
  fly: 'Fly', fall: 'Fall from the sky', grow: 'Grow', shrink: 'Shrink', sleep: 'Sleep', explode: 'Explode',
  dribble: 'Dribble', shoot: 'Shoot and score', dunk: 'Dunk', miss: 'Miss the shot', volley: 'Lots of shots',
  stare: 'Everyone stares up', ride: 'Sit on the hoop', drop: 'Drop it in from the hoop',
};
// actions that need the hoop and ball, wherever the scene is set (yes, you can dunk on the Moon)
export const HOOP_ACTIONS = ['dribble', 'shoot', 'dunk', 'miss', 'volley', 'stare', 'ride', 'drop'];
