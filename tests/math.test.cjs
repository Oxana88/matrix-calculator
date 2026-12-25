const test = require('node:test')
const assert = require('node:assert/strict')
const {calculate} = require('../script.js')
const A = [[1,2,3],[4,5,6]]
const S = [[1,2,3],[0,4,5],[1,0,6]]
const cases = [
  ['add',A,A,{},[['2','4','6'],['8','10','12']]],
  ['add',[['0,1']],[[0.2]],{},[['0,3']]],
  ['multiply',A,[[7,8],[9,10],[11,12]],{},[['58','64'],['139','154']]],
  ['multiply',[[1,2]],[[3],[4]],{},[['11']]],
  ['scale',A,[],{k:'-0,5'},[['-0,5','-1','-1,5'],['-2','-2,5','-3']]],
  ['scale',[[5]],[],{k:0},[['0']]],
  ['transpose',A,[],{},[['1','4'],['2','5'],['3','6']]],
  ['det',[[0]],[],{},'0'],
  ['det',[[1,2],[3,4]],[],{},'-2'],
  ['det',S,[],{},'22'],
  ['det',[[0.1,0.2],[0.3,0.6]],[],{},'0'],
  ['det',[['9007199254740993',0],[0,2]],[],{},'18014398509481986'],
  ['minor',S,[],{i:1,j:2},'-5'],
  ['cofactor',S,[],{i:1,j:2},'5'],
  ['minor',[[4]],[],{i:1,j:1},'1'],
  ['cofactor',[[2,0],[3,4]],[],{i:2,j:1},'0']
]
for (const [n,[op,a,b,options,expected]] of cases.entries()) {
  test(op+' case '+(n+1),()=>{
    const {result,steps}=calculate(op,a,b,options)
    assert.deepEqual(result,expected)
    assert.ok(steps.length)
  })
}
for (const n of [4,5,6]) {
  test('dense determinant '+n+'x'+n,()=>{
    // I + all-ones matrix has eigenvalues n+1 and 1 (multiplicity n-1).
    const m=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?2:1))
    assert.equal(calculate('det',m).result,String(n+1))
  })
}
for (const [label,args,pattern] of [
  ['empty A',['det',[['']]],/Заполните/],
  ['empty B',['multiply',A,[]],/матрицу B/],
  ['hole',['transpose',[[1,''],[2,3]]],/ячейку/],
  ['invalid number',['det',[['x']]],/число/],
  ['missing scalar',['scale',A],/число/],
  ['rectangular determinant',['det',A],/квадратной/],
  ['addition mismatch',['add',A,S],/размеры/],
  ['product mismatch',['multiply',A,[[2]]],/столбцов/],
  ['fractional index',['minor',S,[],{i:1.5,j:1}],/целые/],
  ['index out of range',['cofactor',S,[],{i:4,j:1}],/целые/]
]) test(label,()=>assert.throws(()=>calculate(...args),pattern))
