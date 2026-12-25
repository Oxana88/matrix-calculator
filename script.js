'use strict'

// Decimal arithmetic: each input uses the same power-of-ten denominator.
// Products and determinants are formatted with the appropriate power.
function decimal(raw) {
  const s = String(raw ?? '').trim().replace(',', '.').replace('−','-')
  if (s.length > 32 || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s))
    throw new Error('Введите число, например −2 или 0,25.')
  return s
}

function readGrid(grid, name) {
  let rows = 0, cols = 0
  grid.forEach((row,i) => row.forEach((v,j) => {
    if (String(v).trim()) {
      rows = Math.max(rows,i+1)
      cols = Math.max(cols,j+1)
    }
  }))
  if (!rows) throw new Error('Заполните матрицу ' + name + '.')
  if (rows > 6 || cols > 6) throw new Error('Максимальный размер — 6 × 6.')
  return Array.from({length:rows}, (_,i) => Array.from({length:cols}, (_,j) => {
    const value = grid[i]?.[j]
    const label = name + '[' + (i+1) + ', ' + (j+1) + ']'
    if (value == null || !String(value).trim()) throw new Error('Заполните ячейку ' + label + '.')
    try { return decimal(value) }
    catch { throw new Error('Проверьте число в ' + label + '.') }
  }))
}

function without(matrix, i, j) {
  return matrix.filter((_,r) => r !== i).map(row => row.filter((_,c) => c !== j))
}

function determinant(matrix, trace) {
  if (!matrix.length) return 1n
  if (matrix.length === 1) return matrix[0][0]
  return matrix[0].reduce((sum,x,j) => {
    const sub = without(matrix,0,j)
    const minor = determinant(sub)
    const term = (j%2 ? -x : x) * minor
    trace?.(j,x,sub,minor,term)
    return sum + term
  },0n)
}

function calculate(op, gridA, gridB=[], {k,i,j}={}) {
  const a = readGrid(gridA,'A')
  const b = ['add','multiply'].includes(op) ? readGrid(gridB,'B') : []
  const scalar = op === 'scale' ? decimal(k) : '0'
  const places = Math.max(...[...a.flat(),...b.flat(),scalar].map(s => (s.split('.')[1] || '').length))
  function integer(s) {
    const [whole,frac=''] = s.split('.')
    return BigInt(whole + frac.padEnd(places,'0'))
  }
  function fmt(n,degree=1) {
    const digits = degree*places
    if (!digits) return String(n)
    const s = String(n<0n ? -n : n).padStart(digits+1,'0')
    const frac = s.slice(-digits).replace(/0+$/,'')
    return (n<0n ? '-' : '') + s.slice(0,-digits) + (frac ? ','+frac : '')
  }
  const A = a.map(row => row.map(integer))
  const B = b.map(row => row.map(integer))
  const h = A.length, w = A[0].length
  const steps = []
  const show = m => m.map(row => '[ '+row.map(n=>fmt(n)).join('  ')+' ]').join('\n')
  const square = () => {
    if (h !== w) throw new Error('Матрица A должна быть квадратной.')
  }
  function det(m) {
    if (!m.length) steps.push('Определитель пустой подматрицы равен 1.')
    else if (m.length === 1) steps.push('Для матрицы 1 × 1 берём её единственный элемент.')
    else steps.push('Раскладываем определитель по первой строке. Знаки чередуются, начиная с плюса.')
    const value = determinant(m,(c,x,sub,minor,term) => {
      steps.push('Столбец '+(c+1)+', подматрица:\n'+show(sub)+'\n'+
        (c%2?'−':'+')+' ('+fmt(x)+') × ('+fmt(minor,m.length-1)+') = '+fmt(term,m.length))
    })
    const out = fmt(value,m.length)
    steps.push('Определитель = '+out)
    return out
  }
  function build(rows,cols,formula) {
    return Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>{
      const [expression,value] = formula(r,c)
      steps.push('C['+(r+1)+', '+(c+1)+'] = '+expression+' = '+value)
      return value
    }))
  }
  let result
  switch (op) {
    case 'add':
      if (h !== B.length || w !== B[0].length) throw new Error('Для сложения размеры A и B должны совпадать.')
      result = build(h,w,(r,c)=>[fmt(A[r][c])+' + ('+fmt(B[r][c])+')',fmt(A[r][c]+B[r][c])])
      break
    case 'multiply':
      if (w !== B.length) throw new Error('Число столбцов A должно совпадать с числом строк B. Для умножения на число используйте A × k.')
      result = build(h,B[0].length,(r,c)=>[
        A[r].map((x,t)=>'('+fmt(x)+') × ('+fmt(B[t][c])+')').join(' + '),
        fmt(A[r].reduce((sum,x,t)=>sum+x*B[t][c],0n),2)
      ])
      break
    case 'scale':
      result = build(h,w,(r,c)=>[fmt(A[r][c])+' × ('+scalar+')',fmt(A[r][c]*integer(scalar),2)])
      break
    case 'transpose':
      result = build(w,h,(r,c)=>['A['+(c+1)+', '+(r+1)+']',fmt(A[c][r])])
      break
    case 'det':
      square()
      result = det(A)
      break
    case 'minor':
    case 'cofactor': {
      square()
      const row=Number(i), col=Number(j)
      if (![row,col].every(n=>Number.isInteger(n) && n>=1 && n<=h))
        throw new Error('Укажите целые номера строки и столбца от 1 до '+h+'.')
      const sub = without(A,row-1,col-1)
      steps.push('Исключаем строку '+row+' и столбец '+col+'.\n'+show(sub))
      result = det(sub)
      if (op === 'cofactor') {
        const minor = result
        if ((row+col)%2 && minor !== '0') result = minor.startsWith('-') ? minor.slice(1) : '-'+minor
        steps.push('Aij = (−1)^('+row+' + '+col+') × ('+minor+') = '+result)
      }
      break
    }
    default: throw new Error('Неизвестная операция.')
  }
  return {result,steps}
}

function init() {
  const get = id => document.getElementById(id)
  const details = document.querySelector('details')
  function grid(id) {
    const inputs = Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>{
      const input = document.createElement('input')
      input.inputMode = 'decimal'
      input.maxLength = 32
      input.setAttribute('aria-label',id.toUpperCase()+' '+(r+1)+', '+(c+1))
      get(id).append(input)
      return input
    }))
    return () => inputs.map(row=>row.map(input=>input.value))
  }
  const readA = grid('a'), readB = grid('b')
  function reset() {
    get('heading').textContent = 'Результат'
    for (const id of ['error','result','steps']) get(id).replaceChildren()
    details.hidden = true
    details.open = false
  }
  document.addEventListener('input',reset)
  get('clear').onclick = () => {
    document.querySelectorAll('input').forEach(input=>{ input.value = input.defaultValue })
    reset()
    get('a').firstChild.focus()
  }
  for (const button of document.querySelectorAll('[data-op]')) {
    button.onclick = () => {
      reset()
      try {
        const {result,steps} = calculate(button.dataset.op,readA(),readB(),{
          k:get('k').value,i:get('i').value,j:get('j').value
        })
        get('heading').textContent = 'Результат · '+button.textContent
        if (Array.isArray(result)) {
          const table = document.createElement('table')
          for (const row of result) {
            const tr = table.insertRow()
            for (const value of row) tr.insertCell().textContent = value
          }
          get('result').append(table)
        } else get('result').textContent = result
        get('steps').textContent = steps.join('\n\n')
        details.hidden = false
      } catch (error) {
        get('error').textContent = error.message
      }
    }
  }
}

if (typeof document !== 'undefined') init()
if (typeof module !== 'undefined') module.exports = { calculate }

