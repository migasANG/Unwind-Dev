// Version 4: slower. Taps are [beat, what]; see cap3.js. plain: Open Waters with every arrow type switched off.
module.exports={
 house:{open:['endless','spring'],beats:17,plain:1,bare:1,taps:[]},
 rule:{open:['calm',4],beats:29,hand:[66,84],taps:[[11.5,'near'],[15,'near'],[20.6,'bad'],[25,'near']]},
 cabin:{open:['endless','winter'],beats:11,plain:1,hand:[60,80],taps:[[3.6,'near'],[7.7,'near']],pre:1},
 leaves:{open:['endless','autumn'],beats:11,plain:1,hand:[42,62],taps:[[3.9,'near'],[7.6,'near']],pre:2},
 sea:{open:['endless','coast'],beats:11,plain:1,hand:[58,70],taps:[[3.5,'near'],[7.9,'near']],pre:1},
 hint:{open:['calm',49],beats:32,preIds:[11,5,4,13,12],hand:[62,60],taps:[[10.5,9],[13.8,10],[17.2,3],[20.9,7],[22.7,7]]},
 win:{open:['calm',5],beats:29,tail:14,real:5,rnd0:1,hand:[57,68],taps:[[2,'near'],[5,'near'],[17.9,'el:#replayTune']],left:2},
 end:{open:['endless','coast'],beats:31,plain:1,bare:1,taps:[]},
};
