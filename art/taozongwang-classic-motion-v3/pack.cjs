// Rebuild this version from its native walking strips.
process.env.SPRITE_REPACK_OUTPUT_DIR = __dirname;
process.argv = [process.argv[0], process.argv[1], 'taozongwang'];
require('../field-sprite-repack-v1/pack.cjs');
