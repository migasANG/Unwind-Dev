// Taps are [beat, what] at 104 bpm, uneven on purpose: a person looks, moves, taps. what: arrow id, 'near' (a good move close to the
// hand), 'thaw' (hit a frozen arrow), 'bad' (an honest mistake). hand: where the hand starts, in % of the screen.
module.exports={
 hook:{open:['ch',11],beats:8,hand:[62,88],taps:[[1.55,16],[5.85,'near']]},
 title:{open:['calm',9],beats:4,taps:[]},
 rule:{lives:1,open:['calm',49],beats:12,hearts:1,hand:[66,80],taps:[[1.7,'near'],[3.75,'near'],[7.2,'bad'],[10.3,'near']]},
 winter:{open:['winter',4],beats:5,hand:[60,75],taps:[[1.25,'thaw'],[3.3,'near']],pre:3},
 spring:{open:['spring',4],beats:5,hand:[40,70],taps:[[1.1,'near'],[3.35,'near']],pre:3},
 summer:{open:['summer',4],beats:5,hand:[58,40],taps:[[1.3,'near'],[3.2,'near']],pre:5},
 autumn:{open:['autumn',4],beats:5,hand:[44,45],taps:[[1.15,'near'],[3.4,'near']],pre:3},
 special:{open:['calm',69],beats:8,dpr:3,hand:[45,75],taps:[[1.5,'near'],[3.9,'near'],[6.5,'near']]},
 moon:{open:['ch',13],beats:8,hand:[62,70],taps:[[1.4,'near'],[3.3,'near'],[4.75,'near'],[6.7,'near']]},
 win:{open:['calm',9],beats:13,tail:16,real:9,hand:[56,66],taps:[[1.2,'near'],[3.1,'near'],[9.1,'el:#replayTune']],left:2},
 coast:{open:['endless','coast'],beats:21,bare:1,taps:[]},
};
