// Version 5: the text has time to be read while the playing carries on under it. Taps are [beat, what, travel beats]; rests are
// [from, to, x%, y%]: where the hand wanders when there is nothing to tap.
module.exports={
 house:{open:['endless','spring'],beats:14,plain:1,bare:1,taps:[]},
 rule:{open:['calm',4],beats:26,hand:[62,78],taps:[[5.2,'near'],[8.3,'near'],[11.4,'near'],[14.3,'near'],[18.6,'bad'],[21.5,'near'],[24.3,'near']]},
 cabin:{open:['endless','winter'],beats:10,plain:1,hand:[60,80],taps:[[2.1,'near'],[4.9,'near'],[7.6,'near']],pre:1},
 leaves:{open:['endless','autumn'],beats:10,plain:1,hand:[42,62],taps:[[2.4,'near'],[5,'near'],[7.9,'near']],pre:1},
 sea:{open:['endless','coast'],beats:10,plain:1,hand:[58,70],taps:[[2,'near'],[4.7,'near'],[7.5,'near']],pre:1},
 hint:{open:['calm',49],beats:25,preIds:[11,5,4,13,12],hand:[62,60],taps:[[5.6,9],[8.7,10],[11.9,3],[15.4,7],[17,7]],rests:[[18.6,20.6,57,44],[21.2,23.4,55,62]]},
 win:{open:['calm',5],beats:26,tail:15,real:5,rnd0:1,hand:[57,68],taps:[[1.6,'near'],[4.2,'near'],[11.4,'el:#replayTune',2.55]],rests:[[5.3,6.6,60,55],[13.1,14.4,61,72]],left:2},
 end:{open:['endless','coast'],beats:27,plain:1,bare:1,taps:[]},
};
