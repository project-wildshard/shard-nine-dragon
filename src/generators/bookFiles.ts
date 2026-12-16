import { haPort } from './haPorts';

// HOST-AUDIT HA22 `names` (lane ha22-2, HA11 and HA13): the model rows and the practice course's fixed kits under the
// format's generic `models/world-scenes/<id>` and `geometry/fixed-kits/<id>` folders (0.117). The rows that read them
// name them: the world/scenes `catalogue` and the practice card's `file`. Off, the shipped fixed names.
export const SCENE_MODELS_FILE = haPort('names') ? 'models/world-scenes/world.json' : 'models/world-scenes.json';
export const FIXED_KITS_FILE = haPort('names') ? 'geometry/fixed-kits/course.json' : 'geometry/fixed-kits.json';
