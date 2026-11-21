// Repack only corrected front strides; retain other ten frames exactly.
process.argv[2]="baisheng";
require('../classic-front-head-consistency-v1/pack-front.cjs');
